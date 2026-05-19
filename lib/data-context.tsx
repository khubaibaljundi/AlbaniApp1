"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import {
  santriData as globalSantriData,
  kelasData as globalKelasData,
  halaqahData as globalHalaqahData,
  asramaData as globalAsramaData,
  stafData as globalStafData,
  type Santri,
  type Kelas,
  type HalaqahGroup,
  type Asrama,
  type Staf,
} from "@/lib/mock-data";

// ====== Context Shape ======

interface DataContextValue {
  // Live data arrays
  santriList: Santri[];
  kelasList: Kelas[];
  halaqahList: HalaqahGroup[];
  asramaList: Asrama[];
  stafList: Staf[];

  // Setters — update both local state AND the global mock arrays
  setSantriList: (updater: Santri[] | ((prev: Santri[]) => Santri[])) => void;
  setKelasList: (updater: Kelas[] | ((prev: Kelas[]) => Kelas[])) => void;
  setHalaqahList: (updater: HalaqahGroup[] | ((prev: HalaqahGroup[]) => HalaqahGroup[])) => void;
  setAsramaList: (updater: Asrama[] | ((prev: Asrama[]) => Asrama[])) => void;
  setStafList: (updater: Staf[] | ((prev: Staf[]) => Staf[])) => void;
}

const DataContext = createContext<DataContextValue | null>(null);

// ====== Provider ======

export function DataProvider({ children }: { children: ReactNode }) {
  const [santriList, _setSantriList] = useState<Santri[]>(globalSantriData);
  const [kelasList, _setKelasList] = useState<Kelas[]>(globalKelasData);
  const [halaqahList, _setHalaqahList] = useState<HalaqahGroup[]>(globalHalaqahData);
  const [asramaList, _setAsramaList] = useState<Asrama[]>(globalAsramaData);
  const [stafList, _setStafList] = useState<Staf[]>(globalStafData);

  // Load from localStorage on mount
  useEffect(() => {
    const loadFromStorage = <T,>(key: string, globalArr: T[], setLocal: (val: T[]) => void) => {
      const stored = localStorage.getItem(key);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setLocal(parsed);
          globalArr.splice(0, globalArr.length, ...parsed);
        } catch (e) {
          console.error(`Failed to parse ${key} from localStorage`);
        }
      }
    };

    loadFromStorage('albaniapp_santri', globalSantriData, _setSantriList);
    loadFromStorage('albaniapp_kelas', globalKelasData, _setKelasList);
    loadFromStorage('albaniapp_halaqah', globalHalaqahData, _setHalaqahList);
    loadFromStorage('albaniapp_asrama', globalAsramaData, _setAsramaList);
    loadFromStorage('albaniapp_staf', globalStafData, _setStafList);
  }, []);

  // useCallback dipanggil langsung di level komponen (bukan di dalam helper)
  // untuk mematuhi Rules of Hooks.
  const setSantriList = useCallback(
    (updater: Santri[] | ((prev: Santri[]) => Santri[])) => {
      _setSantriList((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        globalSantriData.splice(0, globalSantriData.length, ...next);
        localStorage.setItem('albaniapp_santri', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setKelasList = useCallback(
    (updater: Kelas[] | ((prev: Kelas[]) => Kelas[])) => {
      _setKelasList((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        globalKelasData.splice(0, globalKelasData.length, ...next);
        localStorage.setItem('albaniapp_kelas', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setHalaqahList = useCallback(
    (updater: HalaqahGroup[] | ((prev: HalaqahGroup[]) => HalaqahGroup[])) => {
      _setHalaqahList((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        globalHalaqahData.splice(0, globalHalaqahData.length, ...next);
        localStorage.setItem('albaniapp_halaqah', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setAsramaList = useCallback(
    (updater: Asrama[] | ((prev: Asrama[]) => Asrama[])) => {
      _setAsramaList((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        globalAsramaData.splice(0, globalAsramaData.length, ...next);
        localStorage.setItem('albaniapp_asrama', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  const setStafList = useCallback(
    (updater: Staf[] | ((prev: Staf[]) => Staf[])) => {
      _setStafList((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        globalStafData.splice(0, globalStafData.length, ...next);
        localStorage.setItem('albaniapp_staf', JSON.stringify(next));
        return next;
      });
    },
    []
  );

  return (
    <DataContext.Provider
      value={{
        santriList,
        kelasList,
        halaqahList,
        asramaList,
        stafList,
        setSantriList,
        setKelasList,
        setHalaqahList,
        setAsramaList,
        setStafList,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

// ====== Hook ======

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside <DataProvider>");
  return ctx;
}
