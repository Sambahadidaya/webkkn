'use client';

import { useEffect, useState } from 'react';

/**
 * Menunda perubahan nilai untuk pencarian agar tidak memicu request berlebihan.
 * @template T
 * @param {T} value
 * @param {number} [delayMs=350]
 * @returns {T}
 */
export function useDebounce(value, delayMs = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
