/** Asks the browser not to discard the data when the device runs low on space (US-10). */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  try {
    return (await navigator.storage.persisted()) || (await navigator.storage.persist());
  } catch (error) {
    console.error(error);
    return false;
  }
}
