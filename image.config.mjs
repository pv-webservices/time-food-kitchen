// Central image-generation settings for the JUST NOW website.
// Images are generated at build/dev time through the local Codex CLI (ChatGPT sign-in),
// never from the browser. Change models, quality or sizes here only.
export const imageConfig = {
  // Model routing. "flare" handles routine supporting visuals, "sunburst" handles key hero assets.
  models: {
    flare: process.env.IMAGE_MODEL_FLARE || 'gpt-image-1-mini',
    sunburst: process.env.IMAGE_MODEL_SUNBURST || 'gpt-image-1',
  },
  quality: {
    default: process.env.IMAGE_QUALITY_DEFAULT || 'medium',
    premium: process.env.IMAGE_QUALITY_PREMIUM || 'high',
  },
  sizes: {
    square: { width: 1024, height: 1024 },
    landscape: { width: 1536, height: 1024 },
    portrait: { width: 1024, height: 1536 },
  },
  // Shared art direction appended to every brief so all images feel like one shoot.
  style:
    'Photorealistic editorial food photograph for a premium Indian pure-vegetarian home kitchen brand. Warm natural window light, rich true-to-life colours, authentic handmade textures, appetizing cookbook styling. No text, no watermark, no logos, no lettering, no faces. No meat, egg or fish.',
}

// Premium quality and the hero model are used for important client-facing assets.
export function routeImage(tier = 'default') {
  const premium = tier === 'premium'
  return {
    model: premium ? imageConfig.models.sunburst : imageConfig.models.flare,
    quality: premium ? imageConfig.quality.premium : imageConfig.quality.default,
  }
}
