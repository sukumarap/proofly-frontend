import type { FtueEventName, FtueProject, FtueState, FtueStep, UploadItem } from "@/lib/ftue/types";

const FTUE_PREFIX = "proofly.ftue.v1";
const EVENT_PREFIX = "proofly.ftue.event";
const VERSION = 1;

function storageKey(userId: string) {
  return `${FTUE_PREFIX}:${userId}`;
}

function nowIso() {
  return new Date().toISOString();
}

export function createDefaultState(): FtueState {
  return {
    version: VERSION,
    role: "photographer",
    startedAt: nowIso(),
    activatedAt: null,
    onboardingDismissed: false,
    onboardingStep: "welcome",
    checklist: { project: false, upload: false, share: false, preview: false },
    projects: [],
    activeProjectId: null,
    uploadQueue: [],
  };
}

export function readFtueState(userId: string): FtueState {
  if (typeof window === "undefined") return createDefaultState();
  const raw = window.localStorage.getItem(storageKey(userId));
  if (!raw) return createDefaultState();
  try {
    const parsed = JSON.parse(raw) as FtueState;
    if (parsed.version !== VERSION) return createDefaultState();
    return parsed;
  } catch {
    return createDefaultState();
  }
}

export function writeFtueState(userId: string, state: FtueState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(storageKey(userId), JSON.stringify(state));
}

export function updateFtueState(userId: string, updater: (prev: FtueState) => FtueState): FtueState {
  const next = updater(readFtueState(userId));
  writeFtueState(userId, next);
  return next;
}

export function trackFtueEvent(userId: string, event: FtueEventName, payload: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const detail = {
    event,
    user_id: userId,
    timestamp: nowIso(),
    ...payload,
  };
  window.dispatchEvent(new CustomEvent(EVENT_PREFIX, { detail }));
  // Lightweight tracker hookpoint for analytics SDK integration.
  // eslint-disable-next-line no-console
  console.info("[ftue-event]", detail);
}

export function checklistProgress(state: FtueState): number {
  const values = Object.values(state.checklist);
  const completed = values.filter(Boolean).length;
  return Math.round((completed / values.length) * 100);
}

export function nextStepFromState(state: FtueState): FtueStep {
  if (!state.checklist.project) return "project";
  if (!state.checklist.upload) return "upload";
  if (!state.checklist.preview) return "preview";
  if (!state.checklist.share) return "share";
  return "success";
}

export function isActivated(state: FtueState): boolean {
  return Boolean(state.activatedAt);
}

export function onboardingPath(step: FtueStep): string {
  return `/onboarding/${step}`;
}

export function dismissOnboarding(state: FtueState): FtueState {
  return { ...state, onboardingDismissed: true };
}

export function showOnboarding(state: FtueState): FtueState {
  return { ...state, onboardingDismissed: false };
}

export function setStep(state: FtueState, step: FtueStep): FtueState {
  return { ...state, onboardingStep: step };
}

export function addProject(state: FtueState, project: Pick<FtueProject, "name" | "clientName" | "eventType">): FtueState {
  const id = `proj_${Math.random().toString(36).slice(2, 9)}`;
  const nextProject: FtueProject = {
    id,
    name: project.name,
    clientName: project.clientName,
    eventType: project.eventType,
    createdAt: nowIso(),
    images: [],
    shareLink: null,
    sharedAt: null,
  };
  return {
    ...state,
    projects: [nextProject, ...state.projects],
    activeProjectId: id,
    checklist: { ...state.checklist, project: true },
    onboardingStep: "upload",
  };
}

export function addProjectFromBackend(
  state: FtueState,
  project: { id: string; name: string; clientName?: string; eventType?: string; createdAt?: string },
): FtueState {
  const existing = state.projects.find((item) => item.id === project.id);
  const nextProject: FtueProject = {
    id: project.id,
    name: project.name,
    clientName: project.clientName ?? "",
    eventType: project.eventType ?? "General",
    createdAt: project.createdAt ?? nowIso(),
    images: existing?.images ?? [],
    shareLink: existing?.shareLink ?? null,
    sharedAt: existing?.sharedAt ?? null,
  };

  return {
    ...state,
    projects: [nextProject, ...state.projects.filter((item) => item.id !== project.id)],
    activeProjectId: project.id,
    checklist: { ...state.checklist, project: true },
    onboardingStep: "upload",
  };
}

export function upsertUploadQueue(state: FtueState, queue: UploadItem[]): FtueState {
  return { ...state, uploadQueue: queue };
}

export function setProjectImages(state: FtueState, images: string[]): FtueState {
  if (!state.activeProjectId) return state;
  return {
    ...state,
    projects: state.projects.map((p) => (p.id === state.activeProjectId ? { ...p, images } : p)),
    checklist: { ...state.checklist, upload: images.length > 0 },
  };
}

export function markPreviewed(state: FtueState): FtueState {
  return {
    ...state,
    checklist: { ...state.checklist, preview: true },
    onboardingStep: "client-preview",
  };
}

export function markShared(state: FtueState): FtueState {
  const link = state.activeProjectId
    ? `${window.location.origin}/gallery/${state.activeProjectId}`
    : `${window.location.origin}/gallery/demo`;
  return {
    ...state,
    activatedAt: nowIso(),
    checklist: { ...state.checklist, share: true },
    onboardingStep: "success",
    projects: state.projects.map((p) =>
      p.id === state.activeProjectId ? { ...p, shareLink: link, sharedAt: nowIso() } : p,
    ),
  };
}

export function getActiveProject(state: FtueState): FtueProject | null {
  if (!state.activeProjectId) return null;
  return state.projects.find((p) => p.id === state.activeProjectId) ?? null;
}

export function setActivationCookie(activated: boolean) {
  if (typeof document === "undefined") return;
  if (activated) {
    document.cookie = "proofly_ftue=activated; path=/; max-age=31536000; SameSite=Lax";
  }
}
