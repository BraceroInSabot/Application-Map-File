import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

/** Screens live in the URL hash, so the phone's back button works without a router. */
export function useHashRoute(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash);
}
