"use client";

/**
 * halaqah-store.tsx
 * Shared React Context store for halaqah targets and transactions.
 * Wrap the halaqah layout (or root layout) with <HalaqahProvider> so that
 * Target Hafalan, Catatan Hafalan, and the Dashboard all read from and write
 * to the same in-memory state — giving real-time cross-page integration.
 */

import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import {
  targetHafalanData as mockTargets,
  halaqahTransactionData as mockTx,
  santriData,
  type TargetHafalan,
  type HalaqahTransaction,
} from "@/lib/mock-data";
import { quranSurahs } from "@/lib/quran-surahs";

// ============================================================
// Types
// ============================================================

export interface HafalanRecord {
  santriId: string;
  tanggal: string;
  jenisSetoran: "Quran" | "Hadis" | "Mutun" | "";
  awalSurah: string;
  awalAyat: string;
  posisiAwal: string;
  akhirSurah: string;
  akhirAyat: string;
  posisiAkhir: string;
  halaman: number;
  catatan: string;
}

export interface KelasProgress {
  kelas: string;
  jenjang: string;
  juz: number[];
  jumlahSantri: number;
  targetSurahs: number;
  totalDeposited: number;
  totalPages: number;
  avgPct: number;
}

interface HalaqahContextValue {
  // ── Targets ──────────────────────────────────────────────
  targets: TargetHafalan[];
  updateTarget: (id: number, patch: Partial<Omit<TargetHafalan, "id">>) => void;
  deleteTarget: (id: number) => void;

  // ── Transactions / catatan ────────────────────────────────
  transactions: HalaqahTransaction[];
  /** Upsert a record keyed by santriId+tanggal */
  upsertRecord: (record: HafalanRecord) => void;
  /** Get a record for a specific santri+date (or undefined) */
  getRecord: (santriId: string, tanggal: string) => HafalanRecord | undefined;
  /** All unique dates that have at least one transaction */
  availableDates: string[];

  // ── Dashboard aggregation ────────────────────────────────
  kelasProgress: KelasProgress[];
  totalTransactions: number;
  totalPages: number;
  avgPct: number;
}

// ============================================================
// Helpers
// ============================================================

function surahName(id: number) {
  return quranSurahs.find((s) => s.id === id)?.name ?? `#${id}`;
}
surahName; // suppress unused warning — used indirectly

function buildRecordsMap(txs: HalaqahTransaction[]): Map<string, HafalanRecord> {
  const map = new Map<string, HafalanRecord>();
  for (const tx of txs) {
    const key = `${tx.santriId}__${tx.tanggal}`;
    map.set(key, {
      santriId: tx.santriId,
      tanggal: tx.tanggal,
      jenisSetoran: tx.jenisSetoran,
      awalSurah: String(tx.awalSurah),
      awalAyat: String(tx.awalAyat),
      posisiAwal: "",
      akhirSurah: String(tx.akhirSurah),
      akhirAyat: String(tx.akhirAyat),
      posisiAkhir: "",
      halaman: tx.halaman,
      catatan: tx.catatan,
    });
  }
  return map;
}

function computeKelasProgress(
  targets: TargetHafalan[],
  recordsMap: Map<string, HafalanRecord>
): KelasProgress[] {
  const kelasSet = [...new Set(targets.map((t) => t.kelas))].sort();

  return kelasSet.map((kelas) => {
    const kelasTargets = targets.filter((t) => t.kelas === kelas);
    const totalTargetSurahs = kelasTargets.reduce((s, t) => s + t.surahIds.length, 0);
    const santriInKelas = santriData.filter((s) => s.kelas === kelas);

    let totalDeposited = 0;
    let totalPages = 0;

    for (const santri of santriInKelas) {
      const surahSet = new Set<number>();
      for (const [, rec] of recordsMap) {
        if (rec.santriId !== santri.id || rec.jenisSetoran !== "Quran") continue;
        const lo = Math.min(parseInt(rec.awalSurah) || 0, parseInt(rec.akhirSurah) || 0);
        const hi = Math.max(parseInt(rec.awalSurah) || 0, parseInt(rec.akhirSurah) || 0);
        for (let s = lo; s <= hi; s++) if (s > 0) surahSet.add(s);
        totalPages += rec.halaman;
      }
      totalDeposited += surahSet.size;
    }

    const avgPct =
      santriInKelas.length > 0 && totalTargetSurahs > 0
        ? Math.round((totalDeposited / (totalTargetSurahs * santriInKelas.length)) * 100)
        : 0;

    return {
      kelas,
      jenjang: kelasTargets[0]?.jenjang ?? "",
      juz: kelasTargets.map((t) => t.juz),
      jumlahSantri: santriInKelas.length,
      targetSurahs: totalTargetSurahs,
      totalDeposited,
      totalPages,
      avgPct: Math.min(avgPct, 100),
    };
  });
}

function txFromRecord(
  rec: HafalanRecord,
  existingId: number,
  nextId: number
): HalaqahTransaction {
  return {
    id: existingId > 0 ? existingId : nextId,
    santriId: rec.santriId,
    tanggal: rec.tanggal,
    jenisSetoran: (rec.jenisSetoran || "Quran") as "Quran" | "Hadis" | "Mutun",
    awalSurah: parseInt(rec.awalSurah) || 0,
    awalAyat: parseInt(rec.awalAyat) || 0,
    akhirSurah: parseInt(rec.akhirSurah) || 0,
    akhirAyat: parseInt(rec.akhirAyat) || 0,
    halaman: rec.halaman,
    catatan: rec.catatan,
  };
}

// ============================================================
// Context
// ============================================================

const HalaqahContext = createContext<HalaqahContextValue | null>(null);

export function HalaqahProvider({ children }: { children: React.ReactNode }) {
  const [targets, setTargets] = useState<TargetHafalan[]>([...mockTargets]);
  const [transactions, setTransactions] = useState<HalaqahTransaction[]>([...mockTx]);

  // Derive a stable records map from transactions
  const recordsMap = useMemo(() => buildRecordsMap(transactions), [transactions]);

  // Available dates (desc)
  const availableDates = useMemo(() => {
    const dates = [...new Set(transactions.map((t) => t.tanggal))];
    return dates.sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  // Dashboard aggregation
  const kelasProgress = useMemo(
    () => computeKelasProgress(targets, recordsMap),
    [targets, recordsMap]
  );

  const totalTransactions = transactions.length;
  const totalPages = useMemo(
    () => kelasProgress.reduce((s, k) => s + k.totalPages, 0),
    [kelasProgress]
  );
  const avgPct = useMemo(
    () =>
      kelasProgress.length > 0
        ? Math.round(
            kelasProgress.reduce((s, k) => s + k.avgPct, 0) / kelasProgress.length
          )
        : 0,
    [kelasProgress]
  );

  // ── Target operations ──────────────────────────────────────
  const updateTarget = useCallback(
    (id: number, patch: Partial<Omit<TargetHafalan, "id">>) => {
      setTargets((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch } : t))
      );
    },
    []
  );

  const deleteTarget = useCallback((id: number) => {
    setTargets((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Transaction / record operations ───────────────────────
  const upsertRecord = useCallback(
    (rec: HafalanRecord) => {
      const key = `${rec.santriId}__${rec.tanggal}`;
      const existing = recordsMap.get(key);
      const existingTx = existing
        ? transactions.find(
            (t) => t.santriId === rec.santriId && t.tanggal === rec.tanggal
          )
        : undefined;

      const newTx = txFromRecord(
        rec,
        existingTx?.id ?? -1,
        transactions.length > 0 ? Math.max(...transactions.map((t) => t.id)) + 1 : 1
      );

      setTransactions((prev) => {
        if (existingTx) {
          return prev.map((t) => (t.id === existingTx.id ? newTx : t));
        }
        return [...prev, newTx];
      });
    },
    [transactions, recordsMap]
  );

  const getRecord = useCallback(
    (santriId: string, tanggal: string): HafalanRecord | undefined => {
      return recordsMap.get(`${santriId}__${tanggal}`);
    },
    [recordsMap]
  );

  const value: HalaqahContextValue = {
    targets,
    updateTarget,
    deleteTarget,
    transactions,
    upsertRecord,
    getRecord,
    availableDates,
    kelasProgress,
    totalTransactions,
    totalPages,
    avgPct,
  };

  return (
    <HalaqahContext.Provider value={value}>{children}</HalaqahContext.Provider>
  );
}

export function useHalaqah() {
  const ctx = useContext(HalaqahContext);
  if (!ctx) throw new Error("useHalaqah must be used inside <HalaqahProvider>");
  return ctx;
}
