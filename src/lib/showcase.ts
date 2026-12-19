import type { UniverseStats } from "./roblox";

/*
 * Which games lead the page.
 *
 * Neither figure answers it alone. Sort by visits and a game that died years
 * ago outranks one with hundreds of players in it right now; sort by players
 * and anything advertised this week jumps the queue, however bad it is. So a
 * game is scored on what it reached, plus what it is doing lately, and the
 * second part only counts as far as players actually like it.
 *
 *   score = reach + (players now + best peak) × trust
 *
 * Every figure is logged, so the gap from 400K to 4M visits counts the same
 * as 4M to 40M: one enormous number can't own the page forever, and a game
 * keeps the reach it earned even once it empties out.
 */

/** A live player is worth about this much of a decade of visits. */
const LIVE_WEIGHT = 0.8;
/** The best it has been seen at, which outlives a quiet afternoon. */
const PEAK_WEIGHT = 0.4;

/*
 * Players only count as proof when people like the game: bought players on a
 * disliked game prove nothing, so below 45% liked they count for nothing at
 * all, and a well-liked game counts for a fifth more.
 */
const TRUST_FLOOR = 0.45;
const TRUST_RANGE = 0.35;
const TRUST_CAP = 1.2;

/** A handful of votes is noise, so the ratio starts near this and earns its way out. */
const VOTE_PRIOR = 40;
const PRIOR_LIKED = 0.6;

export function showcaseScore(live: UniverseStats | undefined): number {
  if (!live) return -1;
  const playing = live.playing ?? 0;
  const likes = live.likes ?? 0;
  const votes = likes + (live.dislikes ?? 0);
  const liked = (likes + VOTE_PRIOR * PRIOR_LIKED) / (votes + VOTE_PRIOR);
  const trust = Math.max(0, Math.min(TRUST_CAP, (liked - TRUST_FLOOR) / TRUST_RANGE));

  const reach = Math.log10(1 + (live.visits ?? 0));
  // Roblox publishes no historical peak, so this is the highest the stats worker has seen.
  const peak = Math.max(live.peak ?? 0, playing);
  const traction = LIVE_WEIGHT * Math.log10(1 + playing) + PEAK_WEIGHT * Math.log10(1 + peak);

  return reach + traction * trust;
}
