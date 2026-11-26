import {
  DEFAULT_TEAM_NAME,
  DEFAULT_SCHOOL_YEAR,
  DEFAULT_REPORT_CONFIG,
  normalizeMember,
} from './attendance.js';

export const STORAGE_KEY = 'vanTeamAttendance_v4_2';

export function getDefaultState() {
  return {
    name: DEFAULT_TEAM_NAME,
    schoolYear: DEFAULT_SCHOOL_YEAR,
    sessionLabel: '',
    names: [],
    status: {},
    reasons: {},
    theme: 'light',
    reportConfig: {
      ...DEFAULT_REPORT_CONFIG,
      fields: { ...DEFAULT_REPORT_CONFIG.fields },
    },
    history: [],
  };
}

export function normalizeState(raw) {
  const base = getDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const names = Array.isArray(raw.names)
    ? raw.names.map(normalizeMember).filter((m) => m.name)
    : [];

  const status = raw.status && typeof raw.status === 'object' ? { ...raw.status } : {};
  const reasons = raw.reasons && typeof raw.reasons === 'object' ? { ...raw.reasons } : {};

  const rc = raw.reportConfig && typeof raw.reportConfig === 'object' ? raw.reportConfig : {};
  const reportConfig = {
    category: ['absent', 'present', 'pending', 'all'].includes(rc.category)
      ? rc.category
      : DEFAULT_REPORT_CONFIG.category,
    format: ['text', 'tsv'].includes(rc.format) ? rc.format : DEFAULT_REPORT_CONFIG.format,
    includeHeader: typeof rc.includeHeader === 'boolean' ? rc.includeHeader : true,
    fields: {
      ...DEFAULT_REPORT_CONFIG.fields,
      ...(rc.fields && typeof rc.fields === 'object' ? rc.fields : {}),
    },
  };

  return {
    name: String(raw.name || DEFAULT_TEAM_NAME).trim() || DEFAULT_TEAM_NAME,
    schoolYear: String(raw.schoolYear ?? DEFAULT_SCHOOL_YEAR).trim(),
    sessionLabel: String(raw.sessionLabel || '').trim(),
    names,
    status,
    reasons,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    reportConfig,
    history: Array.isArray(raw.history) ? raw.history : [],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
