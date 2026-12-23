import type { UniverseStats } from "./roblox";

/*
 * Which games lead the page.
 *
 * Neither figure answers it alone. Sort by visits and a game that emptied out
 * years ago outranks one with thousands of players in it right now; sort by
 * players alone and a game loses everything it ever achieved the week it goes
 * quiet. So a game is scored on what it reached, plus what it is doing now.
 *
 *   score = reach + players now + best peak
 *
 * Every figure is logged, so the gap from 400K to 4M visits counts the same
 * as 4M to 40M: one enormous number can't own the page forever, and a game
 * keeps the reach it earned even once it empties out.
 *
 * The like ratio is deliberately absent. It tracks a game's genre and its
 * audience's temper, not whether the game worked: one of these games holds
 * 3.9M visits at 52% liked, and a 65% game had nearly three thousand people
 * in it at once. Players in the game are the verdict; a vote adds nothing to
 * it. Nor does a ratio guard against a game that bought its players, which is
 * what current players are for: bought traffic stops the week the ads do,
 * while an old peak, once set, is the one figure that can be faked for good.
 */

/** What is happening now, which cannot be faked for long. */
const LIVE_WEIGHT = 1;
/** The best it has been seen at, which outlives a quiet afternoon but counts for less. */
const PEAK_WEIGHT = 0.3;

/** `stated` is the peak the data records for the game, where one is known. */
export function showcaseScore(live: UniverseStats | undefined, stated = 0): number {
  if (!live) return -1;
  const playing = live.playing ?? 0;
  const reach = Math.log10(1 + (live.visits ?? 0));
  // Roblox publishes no historical peak, so the best there is: what was stated, or what the worker saw.
  const peak = Math.max(stated, live.peak ?? 0, playing);

  return reach + LIVE_WEIGHT * Math.log10(1 + playing) + PEAK_WEIGHT * Math.log10(1 + peak);
}
