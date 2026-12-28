import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import seed from "../data/portfolio.json";
import type { PortfolioData } from "../types/portfolio";

export const STORAGE_KEY = "portfolio_data_v1";

const DEFAULT_DATA = seed as unknown as PortfolioData;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function loadInitial(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(DEFAULT_DATA);
    const parsed = JSON.parse(raw) as Partial<PortfolioData>;
    // shallow-merge over defaults so newly added sections in code never crash old saves
    return {
      ...clone(DEFAULT_DATA),
      ...parsed,
      hero: { ...DEFAULT_DATA.hero, ...(parsed.hero ?? {}) },
      about: { ...DEFAULT_DATA.about, ...(parsed.about ?? {}) },
      contact: { ...DEFAULT_DATA.contact, ...(parsed.contact ?? {}) },
      appearance: { ...DEFAULT_DATA.appearance, ...(parsed.appearance ?? {}) },
    };
  } catch {
    return clone(DEFAULT_DATA);
  }
}

interface PortfolioContextValue {
  data: PortfolioData;
  /** Replace whole data (used by import/reset and editors via functional updates). */
  setData: (updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)) => void;
  /** Convenience partial patch, e.g. patch({ hero: {...data.hero, bio: "x"} }) */
  patch: (partial: Partial<PortfolioData>) => void;
  resetToDefault: () => void;
  importData: (parsed: unknown) => void;
  exportData: () => void;
  lastSavedAt: Date | null;
  isModified: boolean;
}

const Ctx = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setDataState] = useState<PortfolioData>(loadInitial);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);

  // Persist every change to localStorage synchronously with the state update
  const dataRef = useRef(data); // mirrored by commit() on every update

  const commit = useCallback((next: PortfolioData) => {
    dataRef.current = next;
    setDataState(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setLastSavedAt(new Date());
    } catch {
      // storage full (e.g. huge base64 images) — keep in-memory state working
    }
  }, []);

  const setData = useCallback<PortfolioContextValue["setData"]>(
    (updater) => {
      const next =
        typeof updater === "function"
          ? (updater as (p: PortfolioData) => PortfolioData)(dataRef.current)
          : updater;
      commit(next);
    },
    [commit],
  );

  const patch = useCallback(
    (partial: Partial<PortfolioData>) => {
      commit({ ...dataRef.current, ...partial });
    },
    [commit],
  );

  const resetToDefault = useCallback(() => {
    commit(clone(DEFAULT_DATA));
  }, [commit]);

  const importData = useCallback((parsed: unknown) => {
    if (!parsed || typeof parsed !== "object") throw new Error("Invalid JSON: expected an object.");
    const p = parsed as Partial<PortfolioData>;
    if (!p.hero || !p.about || !Array.isArray(p.projects) || !Array.isArray(p.skills)) {
      throw new Error("Invalid portfolio.json: missing hero/about/projects/skills sections.");
    }
    commit({
      ...clone(DEFAULT_DATA),
      ...p,
      hero: { ...DEFAULT_DATA.hero, ...p.hero },
      about: { ...DEFAULT_DATA.about, ...p.about },
      contact: { ...DEFAULT_DATA.contact, ...(p.contact ?? {}) },
      appearance: { ...DEFAULT_DATA.appearance, ...(p.appearance ?? {}) },
      experience: Array.isArray(p.experience) ? p.experience : DEFAULT_DATA.experience,
      certificates: Array.isArray(p.certificates) ? p.certificates : DEFAULT_DATA.certificates,
    } as PortfolioData);
  }, [commit]);

  const exportData = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "portfolio.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }, [data]);

  const isModified = useMemo(
    () => JSON.stringify(data) !== JSON.stringify(DEFAULT_DATA),
    [data],
  );

  const value = useMemo<PortfolioContextValue>(
    () => ({ data, setData, patch, resetToDefault, importData, exportData, lastSavedAt, isModified }),
    [data, setData, patch, resetToDefault, importData, exportData, lastSavedAt, isModified],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("usePortfolio must be used within PortfolioProvider");
  return ctx;
}
