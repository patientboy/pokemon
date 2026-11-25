import type { ProfileId, ReadingMode } from "@/content/types";

/**
 * Versioned local progress. Pure functions only; the React provider handles
 * reading and writing browser storage. No personal data is stored.
 */

export const STORAGE_KEY = "pokemon-together.progress";
export const SCHEMA_VERSION = 1;

export type LessonProgress = {
  lessonId: string;
  checkpointId?: string;
  completedCheckIds: string[];
  completedAt?: string;
};

export type ProfileRecord = {
  lessons: Record<string, LessonProgress>;
  badges: string[];
  scenariosCompleted: string[];
};

export type ThemeChoice = "system" | "light" | "dark";

export type Preferences = {
  readAloud: boolean;
  /** App-level request for less motion. It can only reduce motion, never force it on. */
  reduceMotion: boolean;
  theme: ThemeChoice;
};

export type ProgressStore = {
  schemaVersion: number;
  selectedProfile: ProfileId;
  /** Who is learning right now in Learn Together mode. Chosen explicitly; never assumed. */
  sessionParticipants: ProfileId[];
  readingMode: ReadingMode;
  profiles: Record<ProfileId, ProfileRecord>;
  preferences: Preferences;
};

export const PROFILE_LABELS: Record<ProfileId, string> = { parent: "Parent", junior: "Junior" };
export const READING_LABELS: Record<ReadingMode, string> = { junior: "Junior", parent: "Parent", together: "Learn Together" };

const emptyProfile = (): ProfileRecord => ({ lessons: {}, badges: [], scenariosCompleted: [] });

export function defaultStore(): ProgressStore {
  return {
    schemaVersion: SCHEMA_VERSION,
    selectedProfile: "junior",
    sessionParticipants: [],
    readingMode: "junior",
    profiles: { parent: emptyProfile(), junior: emptyProfile() },
    preferences: { readAloud: false, reduceMotion: false, theme: "system" },
  };
}

export type LoadStatus = "empty" | "ok" | "repaired" | "corrupt" | "unknown-version";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isProfile = (v: unknown): v is ProfileId => v === "parent" || v === "junior";
const isMode = (v: unknown): v is ReadingMode => v === "junior" || v === "parent" || v === "together";
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function cleanProfile(v: unknown): { rec: ProfileRecord; repaired: boolean } {
  if (!isObj(v)) return { rec: emptyProfile(), repaired: true };
  let repaired = false;
  const lessons: Record<string, LessonProgress> = {};
  if (isObj(v.lessons)) {
    for (const [k, lp] of Object.entries(v.lessons)) {
      if (!isObj(lp)) {
        repaired = true;
        continue;
      }
      lessons[k] = {
        lessonId: k,
        checkpointId: typeof lp.checkpointId === "string" ? lp.checkpointId : undefined,
        completedCheckIds: strArr(lp.completedCheckIds),
        completedAt: typeof lp.completedAt === "string" ? lp.completedAt : undefined,
      };
    }
  } else repaired = true;
  return { rec: { lessons, badges: [...new Set(strArr(v.badges))], scenariosCompleted: [...new Set(strArr(v.scenariosCompleted))] }, repaired };
}

/** Validate and migrate saved data. Never throws. */
export function parseStore(raw: string | null): { store: ProgressStore; status: LoadStatus } {
  if (raw === null) return { store: defaultStore(), status: "empty" };
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { store: defaultStore(), status: "corrupt" };
  }
  if (!isObj(data) || typeof data.schemaVersion !== "number") return { store: defaultStore(), status: "corrupt" };
  if (data.schemaVersion > SCHEMA_VERSION) return { store: defaultStore(), status: "unknown-version" };
  // Version 1 is the first version, so there is nothing older to migrate yet.
  const d = defaultStore();
  const p = isObj(data.profiles) ? data.profiles : {};
  const parent = cleanProfile(p.parent);
  const junior = cleanProfile(p.junior);
  const prefs = isObj(data.preferences) ? data.preferences : {};
  const store: ProgressStore = {
    schemaVersion: SCHEMA_VERSION,
    selectedProfile: isProfile(data.selectedProfile) ? data.selectedProfile : d.selectedProfile,
    sessionParticipants: [...new Set(strArr(data.sessionParticipants).filter(isProfile))],
    readingMode: isMode(data.readingMode) ? data.readingMode : d.readingMode,
    profiles: { parent: parent.rec, junior: junior.rec },
    preferences: {
      readAloud: typeof prefs.readAloud === "boolean" ? prefs.readAloud : d.preferences.readAloud,
      reduceMotion: typeof prefs.reduceMotion === "boolean" ? prefs.reduceMotion : d.preferences.reduceMotion,
      theme: prefs.theme === "light" || prefs.theme === "dark" || prefs.theme === "system" ? prefs.theme : "system",
    },
  };
  const repaired = parent.repaired || junior.repaired || !isProfile(data.selectedProfile) || !isMode(data.readingMode);
  return { store, status: repaired ? "repaired" : "ok" };
}

/** Whose progress gets recorded right now. Learn Together records only the explicitly chosen participants. */
export function recordingProfiles(s: ProgressStore): ProfileId[] {
  if (s.readingMode === "together") return [...s.sessionParticipants];
  return [s.selectedProfile];
}

function updateProfiles(s: ProgressStore, ids: ProfileId[], fn: (r: ProfileRecord) => ProfileRecord): ProgressStore {
  const profiles = { ...s.profiles };
  for (const id of ids) profiles[id] = fn(profiles[id]);
  return { ...s, profiles };
}

function lessonOf(r: ProfileRecord, lessonId: string): LessonProgress {
  return r.lessons[lessonId] ?? { lessonId, completedCheckIds: [] };
}

export function setCheckpoint(s: ProgressStore, lessonId: string, checkpointId: string): ProgressStore {
  return updateProfiles(s, recordingProfiles(s), (r) => ({ ...r, lessons: { ...r.lessons, [lessonId]: { ...lessonOf(r, lessonId), checkpointId } } }));
}

export function markCheckComplete(s: ProgressStore, lessonId: string, checkId: string): ProgressStore {
  return updateProfiles(s, recordingProfiles(s), (r) => {
    const lp = lessonOf(r, lessonId);
    if (lp.completedCheckIds.includes(checkId)) return r;
    return { ...r, lessons: { ...r.lessons, [lessonId]: { ...lp, completedCheckIds: [...lp.completedCheckIds, checkId] } } };
  });
}

/** Mark a lesson complete and award its badge once. Replays keep the first completion date. */
export function completeLesson(s: ProgressStore, lessonId: string, badgeId: string, now: string): ProgressStore {
  return updateProfiles(s, recordingProfiles(s), (r) => {
    const lp = lessonOf(r, lessonId);
    return {
      ...r,
      badges: r.badges.includes(badgeId) ? r.badges : [...r.badges, badgeId],
      lessons: { ...r.lessons, [lessonId]: { ...lp, completedAt: lp.completedAt ?? now, checkpointId: "recap" } },
    };
  });
}

/** Start a lesson again from the beginning without losing its completed status. */
export function restartLesson(s: ProgressStore, lessonId: string): ProgressStore {
  return updateProfiles(s, recordingProfiles(s), (r) => {
    const lp = lessonOf(r, lessonId);
    return { ...r, lessons: { ...r.lessons, [lessonId]: { ...lp, checkpointId: undefined, completedCheckIds: [] } } };
  });
}

export function completeScenario(s: ProgressStore, scenarioId: string): ProgressStore {
  return updateProfiles(s, recordingProfiles(s), (r) => (r.scenariosCompleted.includes(scenarioId) ? r : { ...r, scenariosCompleted: [...r.scenariosCompleted, scenarioId] }));
}

/** Clear one profile only. The other profile and preferences are untouched. */
export function resetProfile(s: ProgressStore, id: ProfileId): ProgressStore {
  return { ...s, profiles: { ...s.profiles, [id]: emptyProfile() } };
}

export function completedLessonCount(r: ProfileRecord, lessonIds: string[]): number {
  return lessonIds.filter((id) => r.lessons[id]?.completedAt).length;
}

/** The first lesson not yet completed by any recording profile (or the first lesson). */
export function recommendedLessonId(s: ProgressStore, orderedIds: string[]): string {
  const who = recordingProfiles(s);
  const profiles = who.length ? who : [s.selectedProfile];
  return orderedIds.find((id) => profiles.some((p) => !s.profiles[p].lessons[id]?.completedAt)) ?? orderedIds[0];
}
