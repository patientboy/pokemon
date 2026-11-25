"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultStore, parseStore, STORAGE_KEY, type ProgressStore } from "./store";
import { getBrowserStorage, safeRead, safeWrite, type StorageLike } from "./storage";

export type SaveStatus = "loading" | "saved" | "unavailable" | "unknown-version";

type Ctx = {
  store: ProgressStore;
  ready: boolean;
  saveStatus: SaveStatus;
  update: (fn: (s: ProgressStore) => ProgressStore) => void;
};

const ProgressContext = createContext<Ctx | null>(null);

export function ProgressProvider({ children, storage }: { children: ReactNode; storage?: StorageLike | null }) {
  const [store, setStore] = useState<ProgressStore>(defaultStore);
  const [ready, setReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("loading");
  const storageRef = useRef<StorageLike | null>(null);
  const canWrite = useRef(false);

  // Read storage only after hydration, so server and first client render match.
  useEffect(() => {
    const st = storage === undefined ? getBrowserStorage() : storage;
    storageRef.current = st;
    const read = safeRead(st, STORAGE_KEY);
    let next = defaultStore();
    let status: SaveStatus = "unavailable";
    if (read.ok) {
      const parsed = parseStore(read.value);
      next = parsed.store;
      if (parsed.status === "unknown-version") {
        status = "unknown-version";
      } else {
        status = "saved";
        canWrite.current = true;
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time load from browser storage after hydration
    setStore(next);
    setSaveStatus(status);
    setReady(true);
  }, [storage]);

  const update = useCallback((fn: (s: ProgressStore) => ProgressStore) => {
    setStore((prev) => {
      const next = fn(prev);
      if (next !== prev && canWrite.current) {
        const ok = safeWrite(storageRef.current, STORAGE_KEY, JSON.stringify(next));
        if (!ok) {
          canWrite.current = false;
          queueMicrotask(() => setSaveStatus("unavailable"));
        }
      }
      return next;
    });
  }, []);

  // Apply theme and motion preferences to the page.
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const { theme, reduceMotion } = store.preferences;
    const dark = theme === "dark" || (theme === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", !!dark);
    root.dataset.theme = theme;
    root.dataset.reduceMotion = reduceMotion ? "true" : "false";
    try {
      window.localStorage.setItem("pokemon-together.theme", theme);
    } catch {
      /* theme still applies for this visit */
    }
  }, [ready, store.preferences]);

  const value = useMemo(() => ({ store, ready, saveStatus, update }), [store, ready, saveStatus, update]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
