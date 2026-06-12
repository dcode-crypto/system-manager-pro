import { create } from "zustand";

interface Alert {
  id: number;
  fecha: string;
  tipo: string;
  valor: number;
}

interface SystemState {
  cpu: number;
  ram: number;
  disk: number;
  network: number;

  darkMode: boolean;

  alerts: Alert[];

  setCpu: (value: number) => void;
  setRam: (value: number) => void;
  setDisk: (value: number) => void;
  setNetwork: (value: number) => void;

  addAlert: (tipo: string, valor: number) => void;

  toggleDarkMode: () => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  cpu: 45,
  ram: 62,
  disk: 78,
  network: 12,

  darkMode: false,

  alerts: [],

  setCpu: (value) => set({ cpu: value }),
  setRam: (value) => set({ ram: value }),
  setDisk: (value) => set({ disk: value }),
  setNetwork: (value) => set({ network: value }),

  addAlert: (tipo, valor) =>
    set((state) => ({
      alerts: [
        ...state.alerts,
        {
          id: Date.now(),
          fecha: new Date().toLocaleString(),
          tipo,
          valor,
        },
      ],
    })),

  toggleDarkMode: () =>
    set((state) => ({
      darkMode: !state.darkMode,
    })),
}));