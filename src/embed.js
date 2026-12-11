// Embed and article-host rules shared by the app shell, the theme provider and the frame bridge.
// public/theme-init.js runs before any bundle and keeps its own copy of EMBED_ON_VALUES.
export const EMBED_PARAM = 'embed';
const EMBED_ON_VALUES = ['1', 'true', 'yes', 'on'];

/** Only ?embed=1|true|yes|on (any case) asks for embed mode. */
export const isEmbedParamOn = (value) => EMBED_ON_VALUES.includes(String(value ?? '').toLowerCase());

/** F1 Stories pages allowed to host article embeds and talk to them with postMessage. */
export const ARTICLE_ORIGINS = new Set(['https://f1-stories.gr', 'https://www.f1-stories.gr']);
