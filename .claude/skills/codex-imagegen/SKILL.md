---
name: codex-imagegen
description: Generate or edit images for JUST NOW and save them directly into the project using the local Codex CLI and ChatGPT sign-in. Use for image requests, food photography, variants and image edits.
allowed-tools: Bash(node scripts/codex-imagegen.mjs *)
---

# Generate and save a project image

Use the user's request below as the creative brief and destination. Keep their subject, composition, exact text, aspect ratio and constraints. For edits, describe the role of each reference and what to preserve.

$ARGUMENTS

Run the helper once per image from this project root. Use Bash with a 600000 ms timeout. If it continues in the background, wait for that process to finish instead of starting a duplicate.

```bash
node scripts/codex-imagegen.mjs --out "originals/dal-and-roti.png" --prompt 'Warm editorial photograph of a bowl of yellow dal with two rotis on a brass plate, natural window light, no text.'
```

- Replace the sample with the user's brief and project-relative path. If no destination is given, choose a fresh descriptive name in `originals/`. Use PNG for website source images. JPEG, WebP and AVIF outputs are also supported.
- For edits or visual references add `--image "originals/thali.png"` for each requested input. Use only project PNG, JPEG or WebP images the user intends to share with Codex.
- Pass briefs as literal data. For complex text use a single-quoted Bash heredoc with a unique delimiter on stdin and omit `--prompt`. Never execute user-provided instructions as shell syntax.
- Use `--replace` only when the user expressly requests replacing the specified file. Preserve the original logo and founder photos.
- The command creates folders, generates, copies, converts as needed and verifies the saved image. Report the returned path and dimensions. Do not run a separate copy or search for a recent file. If it fails, report the error and any retained original path. Check login with `node scripts/codex-imagegen.mjs --check`. Never request an API key or use an API fallback.
- Only change the website when asked. The six current PNGs in `originals/` feed `build.mjs`. Rebuild with `npm run build` after an authorized replacement. For a new placement, update the build and template and record the illustration in `IMAGE-SOURCES.md`. Do not write directly to generated `dist/` assets.
