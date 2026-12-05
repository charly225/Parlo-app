import { createContext, useContext, useState, type ReactNode } from 'react';

import { createMockRepositories, createSeed } from './mock';
import type { Repositories } from './repositories';

const RepositoriesContext = createContext<Repositories | null>(null);

type DataProviderProps = {
  children: ReactNode;
  /** Injected implementation (tests, SQLite later). Defaults to seeded mocks. */
  repositories?: Repositories;
};

export function DataProvider({ children, repositories }: DataProviderProps) {
  // Created once for the app's lifetime.
  const [value] = useState<Repositories>(() => repositories ?? createMockRepositories(createSeed(Date.now())));
  return <RepositoriesContext.Provider value={value}>{children}</RepositoriesContext.Provider>;
}

export function useRepositories(): Repositories {
  const repositories = useContext(RepositoriesContext);
  if (repositories === null) {
    throw new Error('useRepositories must be used inside <DataProvider>');
  }
  return repositories;
}
