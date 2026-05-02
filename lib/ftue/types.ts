export type FtueRole = "photographer" | "studio";

export type FtueStep =
  | "welcome"
  | "project"
  | "upload"
  | "preview"
  | "client-preview"
  | "share"
  | "success";

export type FtueEventName =
  | "user_signed_up"
  | "onboarding_started"
  | "project_created"
  | "upload_started"
  | "upload_completed"
  | "gallery_previewed"
  | "gallery_shared";

export type UploadStatus = "queued" | "uploading" | "failed" | "completed";

export interface UploadItem {
  id: string;
  name: string;
  size: number;
  progress: number;
  status: UploadStatus;
}

export interface FtueProject {
  id: string;
  name: string;
  clientName: string;
  eventType: string;
  createdAt: string;
  images: string[];
  shareLink: string | null;
  sharedAt: string | null;
}

export interface FtueState {
  version: number;
  role: FtueRole;
  startedAt: string;
  activatedAt: string | null;
  onboardingDismissed: boolean;
  onboardingStep: FtueStep;
  checklist: {
    project: boolean;
    upload: boolean;
    share: boolean;
    preview: boolean;
  };
  projects: FtueProject[];
  activeProjectId: string | null;
  uploadQueue: UploadItem[];
}
