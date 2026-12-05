import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

import { useRepositories } from '@/data';

import { loadHomeData, type HomeData } from './homeData';

export type HomeState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: HomeData };

export type UseHomeDataResult = {
  state: HomeState;
  /** Shows the loader again and reloads (used by the error state). */
  retry: () => void;
};

/**
 * Home screen data, reloaded each time the screen gets the focus (back from a
 * lesson, the flashcards…). A failed background reload keeps the data already
 * shown; the error state only appears when there is nothing to show.
 */
export function useHomeData(): UseHomeDataResult {
  const repositories = useRepositories();
  const [state, setState] = useState<HomeState>({ status: 'loading' });
  // Only the latest request may update the state.
  const latestRequest = useRef(0);

  const load = useCallback(() => {
    latestRequest.current += 1;
    const request = latestRequest.current;
    loadHomeData(repositories, Date.now()).then(
      (data) => {
        if (request === latestRequest.current) {
          setState({ status: 'ready', data });
        }
      },
      (error: unknown) => {
        if (__DEV__) {
          console.warn('Home data failed to load', error);
        }
        if (request === latestRequest.current) {
          setState((previous) => (previous.status === 'ready' ? previous : { status: 'error' }));
        }
      },
    );
  }, [repositories]);

  useFocusEffect(load);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    load();
  }, [load]);

  return { state, retry };
}
