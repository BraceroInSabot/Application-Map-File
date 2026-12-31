/**
 * Bridge to the Android app (`android/`). Its WebView can neither download blobs nor
 * share files, so both go through native code, which answers through
 * `window.onAndroidFileResult`.
 */
export interface NativeFiles {
  save(requestId: string, name: string, mimeType: string, base64: string): void;
  share(requestId: string, name: string, mimeType: string, base64: string): void;
}

declare global {
  interface Window {
    AndroidFiles?: NativeFiles;
    onAndroidFileResult?: (requestId: string, isDone: boolean) => void;
  }
}

const pending = new Map<string, (isDone: boolean) => void>();
let lastRequest = 0;

export const isAndroidApp = () => window.AndroidFiles !== undefined;

async function toBase64(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
  return dataUrl.slice(dataUrl.indexOf(',') + 1);
}

/** Resolves to `false` if the user leaves without saving or choosing an app. */
export async function sendToAndroid(action: keyof NativeFiles, file: File): Promise<boolean> {
  const base64 = await toBase64(file);
  const bridge = window.AndroidFiles;
  if (!bridge) throw new Error('The Android bridge is not available.');

  window.onAndroidFileResult = (requestId, isDone) => {
    pending.get(requestId)?.(isDone);
    pending.delete(requestId);
  };
  const requestId = String(++lastRequest);
  return new Promise((resolve) => {
    pending.set(requestId, resolve);
    bridge[action](requestId, file.name, file.type, base64);
  });
}
