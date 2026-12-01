import { useEffect, useState } from 'react';

import type { RecordSummary } from '../types';
import { totalRecords } from '../utils/recordShare';

/*
 * Timed for the prototype: in mock mode the build is paced here. The real pull is asynchronous
 * and can take minutes, so the real version drives these stages from the server's progress.
 */
const PROVIDER_MS = 900;
const KIND_MS = 240;
const ORGANIZE_MS = 900;

export type BuildStage = 'finding' | 'collecting' | 'organizing' | 'done';

export const STAGE_TEXT: Record<Exclude<BuildStage, 'done'>, string> = {
  finding: 'Finding your providers',
  collecting: 'Collecting your records',
  organizing: 'Organizing your record',
};

/** How many providers have turned up, then how many kinds of record are in. */
export function useBuildRecord(summary: RecordSummary) {
  const providerCount = summary.providers.length;
  const kindCount = summary.kinds.length;
  const [found, setFound] = useState(0);
  const [landed, setLanded] = useState(0);
  const [organized, setOrganized] = useState(false);

  const stage: BuildStage =
    found < providerCount
      ? 'finding'
      : landed < kindCount
        ? 'collecting'
        : organized
          ? 'done'
          : 'organizing';
  const done = stage === 'done';

  const percent = Math.round(
    stage === 'finding'
      ? (found / providerCount) * 35
      : stage === 'collecting'
        ? 35 + (landed / kindCount) * 55
        : stage === 'organizing'
          ? 94
          : 100,
  );

  useEffect(() => {
    if (done) return;
    const [ms, step] =
      stage === 'finding'
        ? [PROVIDER_MS, () => setFound((n) => n + 1)]
        : stage === 'collecting'
          ? [KIND_MS, () => setLanded((n) => n + 1)]
          : [ORGANIZE_MS, () => setOrganized(true)];
    const timer = setTimeout(step, ms);
    return () => clearTimeout(timer);
  }, [stage, found, landed, done]);

  return {
    stage,
    done,
    percent,
    /** Records that have landed so far. */
    total: totalRecords(summary.kinds.slice(0, landed)),
  };
}
