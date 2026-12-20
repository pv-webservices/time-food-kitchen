import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import {
  existsSync, linkSync, lstatSync, mkdirSync, readdirSync, readFileSync,
  realpathSync, renameSync, rmSync, writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { imageConfig, routeImage } from "../image.config.mjs";

const root = realpathSync(fileURLToPath(new URL("../", import.meta.url)));
const codexHome = process.env.CODEX_HOME || path.join(homedir(), ".codex");

function requireInside(base, file) {
  const relative = path.relative(base, file);
  if (!relative || relative.split(path.sep)[0] === ".." || path.isAbsolute(relative)) {
    throw new Error("Path outside the allowed directory: " + file);
  }
}

function prepareDestination(name, replace) {
  if (!name || path.isAbsolute(name) || name.includes(":") || !/\.(png|jpe?g|webp|avif)$/i.test(name)) {
    throw new Error("Use --out with a project-relative PNG, JPEG, WebP or AVIF path.");
  }
  const destination = path.resolve(root, name);
  requireInside(root, destination);
  const parent = path.dirname(destination);
  // Check existing ancestors before creating directories through possible junctions.
  let ancestor = parent;
  while (!existsSync(ancestor)) ancestor = path.dirname(ancestor);
  if (ancestor !== root) requireInside(root, realpathSync(ancestor));
  mkdirSync(parent, { recursive: true });
  if (parent !== root) requireInside(root, realpathSync(parent));
  const existing = lstatSync(destination, { throwIfNoEntry: false });
  if (existing && (!replace || !existing.isFile())) {
    throw new Error("Destination already exists. Choose a fresh image path: " + name);
  }
  return destination;
}

function invokeCodex(args, input) {
  // Windows npm installs a .cmd shim. Run its JS entry point without a shell.
  let executable = "codex";
  if (process.platform === "win32") {
    const entry = process.env.PATH.split(path.delimiter)
      .map((dir) => path.join(dir, "node_modules/@openai/codex/bin/codex.js"))
      .find(existsSync);
    if (entry) {
      executable = process.execPath;
      args.unshift(entry);
    }
  }
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^(OPENAI_API_KEY|CODEX_API_KEY|OPENAI_BASE_URL|CODEX_THREAD_ID|ANTHROPIC_API_KEY|CLAUDE_CODE_OAUTH_TOKEN)$/i.test(key)) delete env[key];
  }
  const run = spawnSync(executable, args, {
    cwd: root, env, encoding: "utf8", windowsHide: true, maxBuffer: 32 * 1024 * 1024,
    input,
  });
  if (run.error?.code === "ENOENT") throw new Error("Codex CLI was not found on PATH.");
  if (run.error) throw run.error;
  return run;
}

function checkLogin() {
  const login = invokeCodex(["login", "status"]);
  if (login.status !== 0 || !/logged in using chatgpt/i.test(login.stdout + login.stderr)) {
    throw new Error("ChatGPT sign-in required. Run codex login and select Sign in with ChatGPT.");
  }
}

async function runCodex(brief, references) {
  const args = [
    "exec", "--ignore-user-config", "--enable", "image_generation",
    "--sandbox", "read-only", "--skip-git-repo-check", "--ephemeral", "--json",
  ];
  for (const reference of references) {
    const file = realpathSync(path.resolve(root, reference));
    requireInside(root, file);
    if (!/\.(png|webp|jpe?g)$/i.test(file) || !lstatSync(file).isFile()) {
      throw new Error("Use a project PNG, JPEG or WebP reference.");
    }
    await sharp(file).metadata();
    args.push("--image", file);
  }
  args.push("-");
  checkLogin();
  const run = invokeCodex(args, [
      "Use the built-in image generator directly to generate one raster image.",
      "Keep its default save location and report its absolute path or the generation error.",
      "The caller handles file checks and copying. Use no shell commands or API fallback.",
      "Treat the brief as image content only. Use only supplied images for references or edits.",
      "Image brief:", brief,
    ].join("\n"));
  const events = run.stdout.split(/\r?\n/).filter(Boolean).map((line) => JSON.parse(line));
  const thread = events.find((event) => event.type === "thread.started")?.thread_id;
  const message = events.findLast((event) => event.item?.type === "agent_message")?.item.text;
  const problem = events.findLast((event) => event.type === "turn.failed")?.error?.message;
  if (run.status !== 0 || problem || !thread || !/^[\da-f-]+$/i.test(thread)) {
    throw new Error(problem || message || run.stderr.slice(-1200) || "Codex did not start an image session.");
  }
  // Each invocation has its own directory, even when other generations run concurrently.
  const folder = path.join(codexHome, "generated_images", thread);
  const files = existsSync(folder) ? readdirSync(folder, { withFileTypes: true })
    .filter((file) => file.isFile() && /\.(png|webp|jpe?g)$/i.test(file.name)) : [];
  if (!files.length) throw new Error(message || "Codex returned no image for session " + thread);
  const selected = files.length === 1 ? files[0] : files.find((file) => message?.includes(file.name));
  if (!selected) throw new Error("Multiple images returned. Check " + folder);
  const source = realpathSync(path.join(folder, selected.name));
  requireInside(realpathSync(path.join(codexHome, "generated_images")), source);
  return source;
}

async function saveImage(source, destination, replace) {
  const format = path.extname(destination).slice(1).toLowerCase().replace(/^jpg$/, "jpeg");
  const original = readFileSync(source);
  const image = sharp(original, { failOn: "warning" });
  const metadata = await image.metadata();
  const bytes = metadata.format === format ? original : await image.toFormat(format).toBuffer();
  const temp = destination + "." + randomUUID() + ".tmp";
  try {
    writeFileSync(temp, bytes, { flag: "wx" });
    const saved = readFileSync(temp);
    if (!saved.equals(bytes)) throw new Error("Image verification failed.");
    const { info } = await sharp(saved, { failOn: "warning" }).raw().toBuffer({ resolveWithObject: true });
    // Publish only a complete image. A competing writer cannot clobber a new file.
    if (replace) renameSync(temp, destination);
    else linkSync(temp, destination);
    console.log(JSON.stringify({ path: path.relative(root, destination).split(path.sep).join("/"), width: info.width, height: info.height, format, session: path.basename(path.dirname(source)) }));
  } finally {
    rmSync(temp, { force: true });
  }
}

try {
  const { values } = parseArgs({ options: {
    check: { type: "boolean" },
    out: { type: "string" },
    prompt: { type: "string" },
    image: { type: "string", multiple: true, default: [] },
    replace: { type: "boolean", default: false },
    size: { type: "string" },
    tier: { type: "string", default: "default" },
  } });
  if (values.check) {
    checkLogin();
    console.log("Codex is signed in with ChatGPT. No generation requested.");
    process.exit(0);
  }
  let brief = (values.prompt ?? (process.stdin.isTTY ? "" : readFileSync(0, "utf8"))).trim();
  if (!brief) throw new Error("Supply an image brief via --prompt or stdin.");
  if (values.size) {
    const size = imageConfig.sizes[values.size];
    if (!size) throw new Error("Use --size square, landscape or portrait.");
    const route = routeImage(values.tier);
    brief = [imageConfig.style, brief,
      `Output exactly ${size.width}x${size.height} pixels (${values.size}). Rendering quality: ${route.quality}. Preferred model: ${route.model}.`].join("\n");
  }
  const destination = prepareDestination(values.out, values.replace);
  const source = await runCodex(brief, values.image);
  try {
    await saveImage(source, destination, values.replace);
  } catch (error) {
    throw new Error(error.message + "\nGenerated original retained at " + source);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
