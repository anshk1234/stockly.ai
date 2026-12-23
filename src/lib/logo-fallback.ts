// Fallback progress for TickerLogo: which of a ticker's logo sources to show.
// Progress belongs to one ticker and its exact list of sources, so a reused
// component (rows keyed by index) never carries a stage over to another ticker,
// and returning to a ticker starts again at its first source.

export type LogoProgress = { key: string; stage: number };

export function logoProgressKey(symbol: string, urls: string[]): string {
  return JSON.stringify([symbol, ...urls]);
}

// The progress to render with: unchanged for the same key, reset otherwise.
export function syncLogoProgress(progress: LogoProgress, key: string): LogoProgress {
  return progress.key === key ? progress : { key, stage: 0 };
}

// After the current source failed to load: move to the next source.
export function nextLogoStage(progress: LogoProgress, key: string): LogoProgress {
  return { key, stage: syncLogoProgress(progress, key).stage + 1 };
}
