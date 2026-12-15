import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { problemMessage } from '@/shared/api/problem';
import { QUERY_ROOTS } from '@/shared/api/queryKeys';
import { useLoadState } from '@/shared/hooks/useLoadState';
import { delay } from '@/shared/utils/delay';

import {
  connectionErrorText,
  getConnection,
  getRecordSources,
  retryConnection,
  startConnection,
} from '../services/ehrService';
import { ConnectError, type EhrConnection, type Hospital, type LoginLink, type RecordSource } from '../types';
import { openHospitalLogin } from '../utils/hospitalLogin';
import { onboardingKeys } from './queryKeys';

/** Ask the backend every 2.5 s, for 2 minutes at most, while the hospital login finishes. */
const POLL_MS = 2500;
const WAIT_MS = 2 * 60 * 1000;
/** iOS can't open the popup while the hospital sheet is still closing. */
const SHEET_CLOSE_MS = Platform.OS === 'ios' ? 350 : 0;

/** The centred popup: waiting for the hospital, connected, or not connected (with Try again). */
export type ConnectState =
  | { phase: 'waiting'; name: string }
  | { phase: 'connected'; name: string }
  | { phase: 'failed'; name: string; message: string; connectionId?: string };

export function useConnectRecords() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: onboardingKeys.sources, queryFn: getRecordSources });
  const sources = query.data ?? [];
  /** The record system whose hospital list is open. */
  const [picking, setPicking] = useState<RecordSource>();
  const [state, setState] = useState<ConnectState>();
  // Each attempt gets a number; a newer one (or leaving the screen) stops an older one's checks.
  const attempt = useRef(0);
  /** The system of the last hospital picked, to reopen its list when connecting never started. */
  const lastSystem = useRef<RecordSource>(undefined);

  useEffect(
    () => () => {
      attempt.current += 1;
    },
    [],
  );

  /** Opens the login, then asks the backend until the connection is settled or time is up. */
  async function follow(load: () => Promise<LoginLink>, name: string) {
    const run = ++attempt.current;
    const current = () => attempt.current === run;
    setState({ phase: 'waiting', name });

    let connection: EhrConnection;
    try {
      const link = await load();
      if (!current()) return;
      if (link.loginUrl) await openHospitalLogin(link.loginUrl);
      connection = link.connection;
    } catch (e) {
      if (!current()) return;
      const message =
        e instanceof ConnectError ? e.message : problemMessage(e, 'We couldn’t connect that hospital. Please try again.');
      setState({ phase: 'failed', name, message });
      return;
    }

    const until = Date.now() + WAIT_MS;
    while (current() && connection.status === 'pending' && Date.now() < until) {
      try {
        connection = await getConnection(connection.id);
      } catch {
        // A missed check (offline for a moment): the next one tries again.
      }
      if (connection.status !== 'pending') break;
      await delay(POLL_MS);
    }
    if (!current()) return;

    if (connection.status === 'connected') {
      setState({ phase: 'connected', name });
      void queryClient.invalidateQueries({ queryKey: QUERY_ROOTS.connections });
      return;
    }
    setState({
      phase: 'failed',
      name,
      connectionId: connection.id,
      message:
        connection.status === 'pending'
          ? 'We didn’t hear back from your hospital. Try again.'
          : connectionErrorText(connection.errorCode),
    });
  }

  async function pickHospital(hospital: Hospital) {
    const system = picking;
    if (!system) return;
    lastSystem.current = system;
    setPicking(undefined);
    await delay(SHEET_CLOSE_MS);
    await follow(() => startConnection(system.id, hospital.id, hospital.name), hospital.name);
  }

  /** A new login link for the failed connection; when none was made, the hospital list again. */
  async function tryAgain() {
    if (state?.phase !== 'failed') return;
    const { connectionId, name } = state;
    if (connectionId) {
      await follow(() => retryConnection(connectionId), name);
      return;
    }
    dismiss();
    await delay(SHEET_CLOSE_MS);
    setPicking(lastSystem.current);
  }

  /** Closes the popup; while waiting, stops checking (the connection may still finish later). */
  function dismiss() {
    attempt.current += 1;
    setState(undefined);
  }

  return {
    sources,
    ...useLoadState(query),
    picking,
    state,
    canContinue: sources.some((s) => s.connected),
    choose: (source: RecordSource) => setPicking(source),
    closePicker: () => setPicking(undefined),
    pickHospital,
    tryAgain,
    dismiss,
  };
}
