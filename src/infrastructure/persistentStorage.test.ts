import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestPersistentStorage } from './persistentStorage';

afterEach(() => vi.unstubAllGlobals());

describe('persistent storage', () => {
  it('asks the browser to keep the data', async () => {
    const persist = vi.fn(async () => true);
    vi.stubGlobal('navigator', { storage: { persisted: async () => false, persist } });

    expect(await requestPersistentStorage()).toBe(true);
    expect(persist).toHaveBeenCalledOnce();
  });

  it('carries on where the browser cannot persist', async () => {
    vi.stubGlobal('navigator', {});

    expect(await requestPersistentStorage()).toBe(false);
  });
});
