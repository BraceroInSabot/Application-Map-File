import { isAndroidApp, sendToAndroid } from './androidFiles';

export const canShareFile = (file: File) =>
  isAndroidApp() || (typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] }));

/** Resolves to `false` when the user closes the share sheet. */
export async function shareFile(file: File): Promise<boolean> {
  if (isAndroidApp()) return sendToAndroid('share', file);
  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    // Closing the share sheet is a choice, not a failure.
    if (error instanceof DOMException && error.name === 'AbortError') return false;
    throw error;
  }
}
