import { afterEach, describe, expect, it, vi } from 'vitest';
import { download } from '../ui/download';
import { canShareFile, shareFile } from './webShare';

const file = new File(['{}'], 'copia.json', { type: 'application/json' });

/** Native code that receives a request and answers it. */
function installBridge(isDone: boolean) {
  const answer = (requestId: string) =>
    queueMicrotask(() => window.onAndroidFileResult?.(requestId, isDone));
  const bridge = { save: vi.fn(answer), share: vi.fn(answer) };
  window.AndroidFiles = bridge;
  return bridge;
}

afterEach(() => delete window.AndroidFiles);

describe('Android app files', () => {
  it('saves through the native code', async () => {
    const bridge = installBridge(true);

    expect(await download(file)).toBe(true);
    expect(bridge.save).toHaveBeenCalledWith(expect.any(String), 'copia.json', 'application/json', 'e30=');
  });

  it('shares any file, and reports when the user gives up', async () => {
    const bridge = installBridge(false);

    expect(canShareFile(file)).toBe(true);
    expect(await shareFile(file)).toBe(false);
    expect(bridge.share).toHaveBeenCalledOnce();
  });
});
