import { quranPages } from './quran-pages';
import { quranSurahs } from './quran-surahs';

export function getPageNumber(surahId: number, verseNumber: number): number {
  if (surahId < 1 || surahId > 114) return 0;
  
  let left = 0;
  let right = quranPages.length - 1;
  let pageIndex = 0;

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    const p = quranPages[mid];

    if (p.sura < surahId || (p.sura === surahId && p.aya <= verseNumber)) {
      pageIndex = mid;
      left = mid + 1;
    } else {
      right = mid - 1;
    }
  }

  return quranPages[pageIndex].page;
}

export function calculatePages(startSurah: number, startAya: number, endSurah: number, endAya: number): number {
  if (!startSurah || !startAya || !endSurah || !endAya) return 0;
  
  const startPage = getPageNumber(startSurah, startAya);
  const endPage = getPageNumber(endSurah, endAya);
  
  if (startPage === 0 || endPage === 0) return 0;

  const difference = endPage - startPage;
  return difference >= 0 ? difference + 1 : 0;
}

// ====== JUZ BOUNDARIES ======
// Standard Mushaf Madinah juz boundaries: each juz starts at a specific surah:ayah
// Format: { juz, startSurah, startAyah }
export const juzBoundaries = [
  { juz: 1, startSurah: 1, startAyah: 1 },
  { juz: 2, startSurah: 2, startAyah: 142 },
  { juz: 3, startSurah: 2, startAyah: 253 },
  { juz: 4, startSurah: 3, startAyah: 93 },
  { juz: 5, startSurah: 4, startAyah: 24 },
  { juz: 6, startSurah: 4, startAyah: 148 },
  { juz: 7, startSurah: 5, startAyah: 83 },
  { juz: 8, startSurah: 6, startAyah: 111 },
  { juz: 9, startSurah: 7, startAyah: 88 },
  { juz: 10, startSurah: 8, startAyah: 41 },
  { juz: 11, startSurah: 9, startAyah: 93 },
  { juz: 12, startSurah: 11, startAyah: 6 },
  { juz: 13, startSurah: 12, startAyah: 53 },
  { juz: 14, startSurah: 15, startAyah: 1 },
  { juz: 15, startSurah: 17, startAyah: 1 },
  { juz: 16, startSurah: 18, startAyah: 75 },
  { juz: 17, startSurah: 21, startAyah: 1 },
  { juz: 18, startSurah: 23, startAyah: 1 },
  { juz: 19, startSurah: 25, startAyah: 21 },
  { juz: 20, startSurah: 27, startAyah: 56 },
  { juz: 21, startSurah: 29, startAyah: 46 },
  { juz: 22, startSurah: 33, startAyah: 31 },
  { juz: 23, startSurah: 36, startAyah: 28 },
  { juz: 24, startSurah: 39, startAyah: 32 },
  { juz: 25, startSurah: 41, startAyah: 47 },
  { juz: 26, startSurah: 46, startAyah: 1 },
  { juz: 27, startSurah: 51, startAyah: 31 },
  { juz: 28, startSurah: 58, startAyah: 1 },
  { juz: 29, startSurah: 67, startAyah: 1 },
  { juz: 30, startSurah: 78, startAyah: 1 },
];

/**
 * Get the list of surahs that belong to a specific juz.
 * Returns array of { id, name } from quranSurahs.
 */
export function getSurahsInJuz(juzNumber: number): { id: number; name: string }[] {
  if (juzNumber < 1 || juzNumber > 30) return [];

  const juzStart = juzBoundaries.find(j => j.juz === juzNumber);
  const juzEnd = juzBoundaries.find(j => j.juz === juzNumber + 1);

  if (!juzStart) return [];

  const startSurah = juzStart.startSurah;
  const endSurah = juzEnd ? juzEnd.startSurah : 114;

  // If the next juz starts at ayah 1 of a surah, that surah belongs to the next juz
  // If it starts at ayah > 1, that surah spans both juz
  const actualEndSurah = juzEnd && juzEnd.startAyah > 1 ? endSurah : endSurah - 1;

  return quranSurahs.filter(s => s.id >= startSurah && s.id <= actualEndSurah);
}

/**
 * Get surah name by id
 */
export function getSurahName(surahId: number): string {
  return quranSurahs.find(s => s.id === surahId)?.name || `Surah ${surahId}`;
}

/**
 * Get a human-readable surah range label for a juz
 * e.g., "An-Naba — An-Naas" for Juz 30
 */
export function getJuzSurahRange(juzNumber: number): string {
  const surahs = getSurahsInJuz(juzNumber);
  if (surahs.length === 0) return '-';
  if (surahs.length === 1) return surahs[0].name;
  return `${surahs[0].name} — ${surahs[surahs.length - 1].name}`;
}

/**
 * Calculate the number of pages in a juz
 */
export function getJuzPageCount(juzNumber: number): number {
  if (juzNumber < 1 || juzNumber > 30) return 0;
  
  const startPage = juzNumber === 1 ? 1 : Math.ceil((juzNumber - 1) * 20.13) + 1;
  // Standard Mushaf: each juz ≈ 20 pages, total 604 pages
  // More accurate: use page boundaries
  const juzStart = juzBoundaries.find(j => j.juz === juzNumber);
  const juzEnd = juzBoundaries.find(j => j.juz === juzNumber + 1);

  if (!juzStart) return 0;

  const startPg = getPageNumber(juzStart.startSurah, juzStart.startAyah);
  const endPg = juzEnd 
    ? getPageNumber(juzEnd.startSurah, juzEnd.startAyah) - 1 
    : 604; // Last page of the Quran

  return endPg - startPg + 1;
}
