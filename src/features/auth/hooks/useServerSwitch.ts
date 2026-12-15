import { useRef, useState } from 'react';

import { getApiServer, setApiServer } from '@/shared/api/client';

/** Taps on the title that open the sheet, each within TAP_GAP_MS of the one before. */
const TAPS = 5;
const TAP_GAP_MS = 1500;

/**
 * TESTING ONLY (ENABLE_SERVER_SWITCH): five quick taps on the Activate your account title open a
 * sheet to type the backend's base URL. Saving points every call at it at once, and on later
 * launches, until it's reset to the .env address.
 */
export function useServerSwitch() {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string>();
  const [server, setServer] = useState(getApiServer);
  const taps = useRef({ count: 0, at: 0 });

  function tapTitle() {
    const now = Date.now();
    const t = taps.current;
    t.count = now - t.at <= TAP_GAP_MS ? t.count + 1 : 1;
    t.at = now;
    if (t.count < TAPS) return;
    t.count = 0;
    const current = getApiServer();
    setServer(current);
    setUrl(current.current);
    setError(undefined);
    setOpen(true);
  }

  async function apply(next: string | null) {
    setSaving(true);
    try {
      await setApiServer(next);
    } finally {
      setSaving(false);
    }
    const now = getApiServer();
    setServer(now);
    setOpen(false);
    setNotice(`Using ${now.current}`);
  }

  function save() {
    const clean = normalizeServerUrl(url);
    if (!clean) {
      setError('Enter the full address, like https://example.ngrok-free.dev');
      return;
    }
    // The .env address itself is saved as "no override", so a later .env change applies again.
    void apply(clean === server.fallback ? null : clean);
  }

  return {
    open,
    url,
    error,
    saving,
    notice,
    server,
    /** True while a typed-in address is in use instead of the .env one. */
    overridden: server.current !== server.fallback,
    setUrl: (value: string) => {
      setUrl(value);
      setError(undefined);
    },
    tapTitle,
    save,
    reset: () => void apply(null),
    close: () => setOpen(false),
    clearNotice: () => setNotice(undefined),
  };
}

/**
 * "hereditary-magically-lamar.ngrok-free.dev/api/schema/" → "https://hereditary-magically-lamar.ngrok-free.dev".
 * Adds https:// when the scheme is missing, and drops a pasted /api/… path and trailing slashes:
 * the app adds /api/v1/… itself. Null when it isn't a web address.
 */
export function normalizeServerUrl(input: string): string | null {
  let url = input.trim();
  if (!url || /\s/.test(url)) return null;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  const match = /^(https?:\/\/[^/?#]+)(\/[^?#]*)?/i.exec(url);
  // A host is localhost or a name with a dot (example.ngrok-free.dev, 192.168.1.20), with an optional port.
  const host = /^https?:\/\/(localhost|[a-z0-9-]+(\.[a-z0-9-]+)+)(:\d{1,5})?$/i;
  if (!match || !host.test(match[1])) return null;
  const path = (match[2] ?? '').replace(/\/api(\/.*)?$/i, '').replace(/\/+$/, '');
  return `${match[1].toLowerCase()}${path}`;
}
