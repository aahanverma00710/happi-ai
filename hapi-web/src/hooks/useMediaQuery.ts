import { useCallback, useSyncExternalStore } from 'react'

/**
 * Subscribes to a CSS media query. Where matchMedia is unavailable (e.g. jsdom)
 * it returns `fallback`.
 */
export function useMediaQuery(query: string, fallback = true): boolean {
  const supported = typeof window !== 'undefined' && typeof window.matchMedia === 'function'

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supported) return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    [query, supported],
  )

  const getSnapshot = () => (supported ? window.matchMedia(query).matches : fallback)
  return useSyncExternalStore(subscribe, getSnapshot, () => fallback)
}

export const DESKTOP_QUERY = '(min-width: 1024px)'
