"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type State = { visited: string[]; missions: string[]; here: string };
const KEY = "shahr-vorudi-v1";
const initial: State = { visited: [], missions: [], here: "register" };

type Ctx = {
  state: State;
  ready: boolean;
  visit: (id: string) => void;
  setHere: (id: string) => void;
  toggleMission: (id: string) => void;
  reset: () => void;
  searchOpen: boolean;
  bagOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  setBagOpen: (v: boolean) => void;
};
const GameCtx = createContext<Ctx | null>(null);
export const useGame = () => {
  const c = useContext(GameCtx);
  if (!c) throw new Error("GameProvider missing");
  return c;
};

export default function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...initial, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  }, [state, ready]);

  const visit = useCallback((id: string) =>
    setState((s) => ({ ...s, here: id, visited: s.visited.includes(id) ? s.visited : [...s.visited, id] })), []);
  const setHere = useCallback((id: string) => setState((s) => ({ ...s, here: id })), []);
  const toggleMission = useCallback((id: string) =>
    setState((s) => ({ ...s, missions: s.missions.includes(id) ? s.missions.filter((m) => m !== id) : [...s.missions, id] })), []);
  const reset = useCallback(() => setState(initial), []);

  const value = useMemo(
    () => ({ state, ready, visit, setHere, toggleMission, reset, searchOpen, bagOpen, setSearchOpen, setBagOpen }),
    [state, ready, visit, setHere, toggleMission, reset, searchOpen, bagOpen]
  );
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}
