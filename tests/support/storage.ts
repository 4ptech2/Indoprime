/** A plain in-memory stand-in for the browser's localStorage. */
export class FakeStorage {
  private data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, String(value));
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

/** What some browsers do in private windows: every touch of localStorage throws. */
export function blockStorage() {
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    get() {
      throw new Error('SecurityError: storage is blocked');
    },
  });
}

export function useStorage(storage: FakeStorage) {
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
}
