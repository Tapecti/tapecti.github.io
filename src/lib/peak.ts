import { experiences } from "@/data/projects";
import type { Experience } from "@/data/types";
import type { UniverseStats } from "./roblox";

export type PeakFigure = { value: number; atLeast?: boolean };
type Stats = Record<string, UniverseStats | undefined>;

/**
 * The day the stats worker started watching. A game published after it has a
 * real peak on record; one published before it has only what it happened to
 * be doing by then, which for a game already past its prime is no peak at
 * all: better to show none than to print 2 under a game that had thousands.
 */
const TRACKING_SINCE = Date.parse("2026-10-29T00:00:00Z");

/**
 * Peak CCU can never be lower than what is live right now, nor lower than a
 * figure already reached. Three sources, highest wins: the peak stated in the
 * data, the record the worker has sampled, and the players in the game at
 * this moment.
 *
 * A stated peak is one Tapecti has evidence for and is shown as given. A
 * tracked one is a floor, since the worker samples every few minutes, so it
 * is shown as "at least".
 */
function raisedPeak(experience: Experience, stats: Stats): PeakFigure | undefined {
  const live = stats[experience.id];
  const stated = experience.peakCCU;
  const created = live?.created ? Date.parse(live.created) : NaN;
  const watchedFromBirth = Number.isFinite(created) && created >= TRACKING_SINCE;

  const tracked = watchedFromBirth ? Math.max(live?.peak ?? 0, live?.playing ?? 0) : 0;
  const best = Math.max(stated?.value ?? 0, tracked);
  if (best <= 0) return undefined;
  return best === stated?.value ? stated : { value: best, atLeast: true };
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
