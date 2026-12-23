import { experiences } from "@/data/projects";
import type { Experience } from "@/data/types";
import type { UniverseStats } from "./roblox";

export type PeakFigure = { value: number; estimated?: boolean };
type Stats = Record<string, UniverseStats | undefined>;

/**
 * The day the stats worker started watching. A game published after it has a
 * real peak on record; one published before it has only what it happened to
 * be doing by then, which for a game already past its prime is no peak at
 * all: better to show none than to print 2 under a game that had thousands.
 */
const TRACKING_SINCE = Date.parse("2026-10-29T00:00:00Z");

/**
 * The peak to show for one game.
 *
 * Two kinds of figure. One stated in the data, which someone found evidence
 * for, and one the stats worker saw for itself. Anything the worker has
 * watched beats a stated figure, however that figure was arrived at: it is
 * the one number here that was definitely true at some moment, which is also
 * how a game climbing right now keeps its peak current without anyone
 * editing it.
 *
 * A game that was already quiet before the worker arrived has no record worth
 * printing, so unless its peak is stated it shows none: better nothing than a
 * 2 under a game that once held thousands.
 */
function raisedPeak(experience: Experience, stats: Stats): PeakFigure | undefined {
  const live = stats[experience.id];
  const stated = experience.peakCCU;
  const created = live?.created ? Date.parse(live.created) : NaN;
  const watchedFromBirth = Number.isFinite(created) && created >= TRACKING_SINCE;

  const seen = Math.max(live?.peak ?? 0, live?.playing ?? 0);
  // What the worker saw counts for any game it has watched beat its stated figure.
  if (seen > (stated?.value ?? 0) && (watchedFromBirth || stated)) return { value: seen };
  return stated && stated.value > 0 ? stated : undefined;
}

/** The highest peak across every game, and the game that set it. */
export function topPeak(stats: Stats): (PeakFigure & { experience: Experience }) | undefined {
  let best: (PeakFigure & { experience: Experience }) | undefined;
  for (const experience of experiences) {
    const peak = raisedPeak(experience, stats);
    if (peak && (!best || peak.value > best.value)) best = { ...peak, experience };
  }
  return best;
}

/**
 * The peak to show for one game: the best figure there is for it. A game
 * nobody has been seen in has none, and shows none.
 */
export function peakFor(experience: Experience, stats: Stats): PeakFigure | undefined {
  return raisedPeak(experience, stats);
}
