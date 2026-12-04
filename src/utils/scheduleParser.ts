import { DAYS_IN_WEEK, WORK_DAYS } from "./format";
import { fetchWithTimeout, getApiUrl } from "./cache";

export interface LessonPair {
  subject: string;
  teacher: string;
}

export interface DayLessonSlot extends LessonPair {
  para: number;
}

export interface TableParaCell extends LessonPair {
  group: string;
}

export type WeekType = "numerator" | "denominator";
export type ScheduleSheetRows = unknown[][];

export const LESSONS_PER_DAY = 5;

export const TIME_TAB: readonly [string, string][] = [
  ["08:00", "09:20"],
  ["09:30", "10:50"],
  ["11:35", "12:55"],
  ["13:05", "14:25"],
  ["14:30", "16:00"],
];

const toMinutes = (hhmm: string): number => {
  const parts = hhmm.split(":").map(Number);
  return (parts[0] || 0) * 60 + (parts[1] || 0);
};

export const TIME_TAB_MINUTES = TIME_TAB.map(([start, end]) => [
  toMinutes(start),
  toMinutes(end),
] as const);

// Опорний понеділок (30 листопада 2026) — тиждень «Знаменник», далі чергування щотижня
const DENOMINATOR_ANCHOR_MONDAY_UTC = Date.UTC(2026, 10, 30);
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

export const SCHEDULE_PAGE_ID = 21347;
export const DEFAULT_EXCEL_PATH =
  "/wp-content/uploads/2026/11/rozklad-i-semestr-2026-2027r.-sajt-new2.xls";

export const EMPTY_LESSON: Readonly<LessonPair> = Object.freeze({ subject: "", teacher: "" });
export const EMPTY_DAY_SLOTS: readonly DayLessonSlot[] = Object.freeze(
  Array.from({ length: LESSONS_PER_DAY }, (_, idx) =>
    Object.freeze({ para: idx + 1, subject: "", teacher: "" })
  )
);

const getWeekMondayUtc = (date: Date): number => {
  const day = date.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + diffToMonday);
};

export const getWeekType = (date: Date): WeekType => {
  const currentMondayUtc = getWeekMondayUtc(date);
  const weekDiff = Math.round((currentMondayUtc - DENOMINATOR_ANCHOR_MONDAY_UTC) / MS_PER_WEEK);
  return Math.abs(weekDiff) % 2 === 1 ? "numerator" : "denominator";
};

export const getWeekLabel = (weekType: WeekType): string =>
  weekType === "numerator" ? "Чисельник" : "Знаменник";

export const getDefaultWorkDay = (date = new Date()): string => {
  const day = date.getDay();
  if (day >= 1 && day <= 5) {
    return DAYS_IN_WEEK[day] || "Понеділок";
  }
  return "Понеділок";
};

export const getDateKey = (date = new Date()): string =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export const normalizeGroupName = (raw: unknown): string => {
  if (raw === null || raw === undefined) return "";
  return String(raw)
    .replace(/група/gi, "")
    .replace(/\s+/g, " ")
    .trim();
};

export const cleanCellValue = (val: unknown): string => {
  if (val === null || val === undefined || val === 0) return "";
  const str = String(val)
    .replace(/"/g, "'")
    .replace(/^,+|,+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (str === "0" || str === "0ʼ" || str === "0'" || str === "-" || str === "—") {
    return "";
  }
  return str;
};

const normalizeTextKey = (str: string): string =>
  String(str || "")
    .toLowerCase()
    .replace(/["'ʼ`]/g, "'")
    .replace(/\s*\.\s*/g, ".")
    .replace(/\s*,\s*/g, ",")
    .replace(/\s+/g, " ")
    .trim();

const SUBJECT_KEYWORD_RE =
  /(?:^|[\s.,\-'"/])(укр|літ|осн|тех|агр|фіз|хім|біол|матем|істор|захист|охорон|прац|матеріал|гідравл|електро|інформат|комп'ютер|діагност|метрол|спротив|вища|мова|фізичн|культуролог|психолог|правознавств|еколог|економ|астроном|агроном|ветеринар|землероб|рослинництв|тваринництв|механік|технолог|креслен|геодез|бухгалт|маркетинг|менеджмент|логістик|фінанс|статист|філософ|соціолог|інозем|англій|німец|виховн|безпек|ботанік|зоолог|програм|стандартиз|фізкультур|україн[аиіоу]|газ|експлуат)/i;

// 3+ літери перед крапкою покривають скорочення дисциплін (Укр., Інж., Осн.), не зачіпаючи ініціали ("Ів.")
const SUBJECT_ABBR_DOT_RE = /[А-ЯІЇЄҐа-яіїєґ]{3,}\./;
const HONORIFIC_DOT_RE = /^(?:проф|доц|викл|асист|зав|канд|мол|ст)\./i;

const isSingleSubjectToken = (val: string, knownSubjects: Set<string>): boolean => {
  const trimmed = String(val || "").trim();
  if (!trimmed) return false;
  const normalized = normalizeTextKey(trimmed);
  if (normalized === "куратор") return false;
  if (knownSubjects.has(normalized)) return true;

  // Абревіатури у верхньому регістрі (ФК, ФВ, СГМ, ДВЗ, ТОБМР)
  if (!/[а-яіїєґa-z]/.test(trimmed) && /[А-ЯІЇЄҐA-Z]{2}/.test(trimmed)) {
    return true;
  }

  if (SUBJECT_ABBR_DOT_RE.test(trimmed) && !HONORIFIC_DOT_RE.test(trimmed)) {
    return true;
  }

  return SUBJECT_KEYWORD_RE.test(normalized);
};

const isSecondSubject = (val: string, knownSubjects: Set<string>): boolean => {
  if (isSingleSubjectToken(val, knownSubjects)) return true;
  if (val.includes(",")) {
    return val.split(",").some((part) => isSingleSubjectToken(part, knownSubjects));
  }
  return false;
};

const collectKnownSubjects = (rows: ScheduleSheetRows, headerRow: unknown[]): Set<string> => {
  const known = new Set<string>();
  for (let dayIdx = 1; dayIdx <= 5; dayIdx++) {
    for (let para = 1; para <= LESSONS_PER_DAY; para++) {
      const rowIndex = (dayIdx - 1) * LESSONS_PER_DAY * 2 + (para - 1) * 2 + 1;
      const subjRow = rows[rowIndex] || [];
      for (let colIndex = 1; colIndex < headerRow.length; colIndex++) {
        const topVal = cleanCellValue(subjRow[colIndex]);
        if (topVal) known.add(normalizeTextKey(topVal));
      }
    }
  }
  return known;
};

const formatLessonPair = (subject: string, teacher = ""): LessonPair => {
  if (subject.toLowerCase() === "виховна година") {
    return { subject: "Виховна Година", teacher: teacher || "Куратор" };
  }
  return { subject, teacher };
};

export const resolveLessonCell = (
  rawTop: unknown,
  rawBottom: unknown,
  weekType: WeekType,
  knownSubjects: Set<string>,
): LessonPair => {
  const top = cleanCellValue(rawTop);
  const bottom = cleanCellValue(rawBottom);

  if (!top && !bottom) return EMPTY_LESSON;

  // Верхній рядок = чисельник, нижній = знаменник
  if (!top && bottom) {
    return weekType === "denominator" ? formatLessonPair(bottom, "") : EMPTY_LESSON;
  }

  if (top && !bottom) {
    return formatLessonPair(top, "");
  }

  if (normalizeTextKey(top) === normalizeTextKey(bottom)) {
    return formatLessonPair(top, "");
  }

  if (isSecondSubject(bottom, knownSubjects)) {
    const activeSubject = weekType === "numerator" ? top : bottom;
    return formatLessonPair(activeSubject, "");
  }

  return formatLessonPair(top, bottom);
};

export const buildLessonsMap = (
  rows: ScheduleSheetRows,
  weekType: WeekType,
): Map<string, LessonPair> => {
  const map = new Map<string, LessonPair>();
  if (!rows || rows.length === 0) return map;

  const headerRow = rows[0] || [];
  const knownSubjects = collectKnownSubjects(rows, headerRow);

  for (let dayIdx = 1; dayIdx <= 5; dayIdx++) {
    const dayName = DAYS_IN_WEEK[dayIdx];
    for (let para = 1; para <= LESSONS_PER_DAY; para++) {
      const rowIndex = (dayIdx - 1) * LESSONS_PER_DAY * 2 + (para - 1) * 2 + 1;
      const subjRow = rows[rowIndex] || [];
      const teachRow = rows[rowIndex + 1] || [];

      for (let colIndex = 1; colIndex < headerRow.length; colIndex++) {
        const groupName = String(headerRow[colIndex] || "");
        if (!groupName) continue;

        const lesson = resolveLessonCell(subjRow[colIndex], teachRow[colIndex], weekType, knownSubjects);
        map.set(`${dayName}|${para}|${groupName}`, lesson);
      }
    }
  }

  return map;
};

export const buildGroupDaySlotsMap = (
  groups: string[],
  lessonsMap: Map<string, LessonPair>,
): Map<string, DayLessonSlot[]> => {
  const map = new Map<string, DayLessonSlot[]>();
  if (groups.length === 0) return map;

  for (const dayName of WORK_DAYS) {
    for (const groupName of groups) {
      const slots: DayLessonSlot[] = Array.from({ length: LESSONS_PER_DAY }, (_, idx) => {
        const para = idx + 1;
        const lesson = lessonsMap.get(`${dayName}|${para}|${groupName}`) || EMPTY_LESSON;
        return { para, subject: lesson.subject, teacher: lesson.teacher };
      });
      map.set(`${dayName}|${groupName}`, slots);
    }
  }
  return map;
};

interface WordPressMediaItem {
  mime_type?: string;
  source_url?: string;
}

const isExcelAttachment = (item: WordPressMediaItem): boolean => {
  const mime = String(item?.mime_type || "").toLowerCase();
  const url = String(item?.source_url || "");
  return (
    mime.includes("ms-excel") ||
    mime.includes("spreadsheetml") ||
    /\.(?:xls|xlsx)(?:\?.*)?$/i.test(url)
  );
};

/**
 * Автоматично визначає шлях до найновішого Excel-розкладу на ocsnau.net
 * через WordPress Media REST API (вкладення сторінки розкладу id=21347).
 */
export async function discoverLatestSchedulePath(): Promise<string> {
  try {
    const mediaUrl = getApiUrl(
      `/wp-json/wp/v2/media?parent=${SCHEDULE_PAGE_ID}&per_page=10&orderby=date&order=desc&_fields=mime_type,source_url`,
    );
    const resp = await fetchWithTimeout(mediaUrl, {}, 5000);
    if (resp.ok) {
      const list = (await resp.json()) as WordPressMediaItem[];
      const excelItem = Array.isArray(list) ? list.find(isExcelAttachment) : undefined;
      if (excelItem?.source_url) {
        return new URL(excelItem.source_url).pathname;
      }
    }
  } catch {
    // Тихий відкат на резервний шлях, якщо API вкладень тимчасово недоступний
  }
  return DEFAULT_EXCEL_PATH;
}

export async function parseScheduleExcel(arrayBuffer: ArrayBuffer): Promise<{
  rows: ScheduleSheetRows;
  groups: string[];
}> {
  const XLSX = await import("xlsx");
  const workbook = XLSX.read(arrayBuffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return { rows: [], groups: [] };
  }
  const firstSheet = workbook.Sheets[firstSheetName];
  if (!firstSheet) {
    return { rows: [], groups: [] };
  }

  const rawData = (XLSX.utils.sheet_to_json(firstSheet, { header: 1 }) as unknown[][]).slice(0, 51);
  if (rawData.length === 0) {
    return { rows: [], groups: [] };
  }

  rawData[0] = (rawData[0] || []).map((cell, idx) =>
    idx === 0 ? cell : normalizeGroupName(cell)
  );
  const parsedGroups = Array.from(new Set(rawData[0].slice(1).filter(Boolean).map(String)));
  return { rows: rawData, groups: parsedGroups };
}
