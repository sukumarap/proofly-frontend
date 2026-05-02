const DEFAULT_HELPER_DOWNLOAD_URL = "https://proofly.in/helper";
const HELPER_SCHEME = "proofly-helper://connect";

export const helperAppDownloadUrl =
  process.env.NEXT_PUBLIC_HELPER_APP_DOWNLOAD_URL || DEFAULT_HELPER_DOWNLOAD_URL;

const STORAGE_KEYS = {
  downloaded: "proofly.helper.downloaded",
  connected: "proofly.helper.connected",
} as const;

export type HelperConnectPayload = {
  connectCode: string;
  apiBase: string;
  projectId?: string;
  projectName?: string;
};

function canUseStorage() {
  return typeof window !== "undefined";
}

export function isHelperDownloaded(): boolean {
  if (!canUseStorage()) return false;
  return window.localStorage.getItem(STORAGE_KEYS.downloaded) === "1";
}

export function isHelperConnected(): boolean {
  if (!canUseStorage()) return false;
  return window.localStorage.getItem(STORAGE_KEYS.connected) === "1";
}

export function markHelperDownloaded() {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.downloaded, "1");
}

export function markHelperConnected() {
  if (!canUseStorage()) return;
  window.localStorage.setItem(STORAGE_KEYS.connected, "1");
}

function toLaunchUrl(payload: HelperConnectPayload): string {
  const params = new URLSearchParams({
    connect_code: payload.connectCode,
    api_base: payload.apiBase,
  });

  if (payload.projectId) params.set("project_id", payload.projectId);
  if (payload.projectName) params.set("project_name", payload.projectName);

  return `${HELPER_SCHEME}?${params.toString()}`;
}

export function launchHelperApp(payload: HelperConnectPayload): boolean {
  if (typeof window === "undefined") return false;

  const launchUrl = toLaunchUrl(payload);
  window.location.href = launchUrl;
  markHelperConnected();
  return true;
}
