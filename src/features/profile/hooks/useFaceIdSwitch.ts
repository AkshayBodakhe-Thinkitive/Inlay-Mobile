import { useState } from 'react';

import { setFaceIdSetting, useFaceIdSetting } from '@/shared/hooks/useFaceIdSetting';
import { checkFaceId, faceIdAvailable } from '@/shared/services/faceId';

/**
 * Profile's "Face ID to open the app" switch. Turning it on checks the patient's face once first;
 * a phone with no face or fingerprint set up gets the "isn't set up" sheet instead.
 */
export function useFaceIdSwitch() {
  const on = useFaceIdSetting();
  const [busy, setBusy] = useState(false);
  const [notSetUp, setNotSetUp] = useState(false);

  async function change(next: boolean) {
    if (busy) return;
    if (!next) {
      setFaceIdSetting(false);
      return;
    }
    setBusy(true);
    try {
      if (!(await faceIdAvailable())) {
        setNotSetUp(true);
        return;
      }
      const result = await checkFaceId('Turn on Face ID');
      if (result.ok) setFaceIdSetting(true);
      else if (result.reason === 'unavailable') setNotSetUp(true);
    } finally {
      setBusy(false);
    }
  }

  return { on, busy, change, notSetUp, closeNotSetUp: () => setNotSetUp(false) };
}
