// @ts-check
// Fallback progress for TickerLogo: which of a ticker's logo sources to show.
// Progress belongs to one ticker and its exact list of sources, so a reused
// component (rows keyed by index) never carries a stage over to another ticker,
// and returning to a ticker starts again at its first source.
// Plain JavaScript (types in JSDoc) so `node --test` runs it on Node 20 too.

/** @typedef {{ key: string, stage: number }} LogoProgress */

/**
 * @param {string} symbol
 * @param {string[]} urls
 * @returns {string}
 */
export function logoProgressKey(symbol, urls) {
  return JSON.stringify([symbol, ...urls]);
}

/**
 * The progress to render with: unchanged for the same key, reset otherwise.
 * @param {LogoProgress} progress
 * @param {string} key
 * @returns {LogoProgress}
 */
export function syncLogoProgress(progress, key) {
  return progress.key === key ? progress : { key, stage: 0 };
}

/**
 * After the current source failed to load: move to the next source.
 * @param {LogoProgress} progress
 * @param {string} key
 * @returns {LogoProgress}
 */
export function nextLogoStage(progress, key) {
  return { key, stage: syncLogoProgress(progress, key).stage + 1 };
}
