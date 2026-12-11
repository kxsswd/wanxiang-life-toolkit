let dbPromise: Promise<any> | null = null;

export function isTauriRuntime(): boolean {
  return (
    typeof window !== "undefined" &&
    Boolean((window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__)
  );
}

export async function getDb() {
  if (!isTauriRuntime()) {
    throw new Error("Web PWA runtime does not use native SQLite");
  }
  if (!dbPromise) {
    dbPromise = import("@tauri-apps/plugin-sql").then(async ({ default: Database }) => {
      const db = await Database.load("sqlite:wanxiang.db");
      await db.execute("PRAGMA foreign_keys = ON;");
      return db;
    });
  }
  return dbPromise;
}
