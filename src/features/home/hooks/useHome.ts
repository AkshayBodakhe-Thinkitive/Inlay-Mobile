import { useEffect, useState } from 'react';

import { getHome } from '../services/homeService';
import type { HomeData } from '../types';

export function useHome() {
  const [data, setData] = useState<HomeData>();
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    getHome()
      .then((d) => active && setData(d))
      .catch(() => active && setError('We couldn’t load your record. Please try again.'));
    return () => {
      active = false;
    };
  }, []);

  return { data, error };
}
