import { isAndroidApp, sendToAndroid } from '../infrastructure/androidFiles';

/**
 * Saves the file on the device: in the downloads folder of a browser, or where the user
 * chooses in the Android app. Resolves to `false` if the user gives up.
 */
export async function download(file: File): Promise<boolean> {
  if (isAndroidApp()) return sendToAndroid('save', file);

  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  // Some browsers start reading the file only after the click returns.
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
  return true;
}
