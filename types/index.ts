/** Shared TypeScript types for Proofly frontend. */

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  studio_name: string;
  theme_preference?: "system" | "dark" | "light";
  avatar_url: string | null;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  owner_id: string;
  plan: string;
  created_at: string;
}

export interface Project {
  id: string;
  org_id: string;
  created_by: string | null;
  name: string;
  client_name: string;
  client_email?: string | null;
  client_phone?: string | null;
  event_name: string;
  event_at?: string | null;
  status: "CREATED" | "UPCOMING" | "UPLOADING" | "READY" | "COMPLETED" | "EXPIRED";
  photo_count: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreateInput {
  name: string;
  client_name?: string;
  client_email?: string;
  client_phone?: string;
  event_name?: string;
  event_at?: string | null;
}

export type ProjectCreateResult = Project;
export type CreateProjectUIState = "idle" | "submitting" | "success" | "error";

export interface Photo {
  id: string;
  project_id: string;
  upload_session_id: string | null;
  file_name: string;
  file_size_bytes: number;
  status: "pending" | "uploaded" | "processing" | "ready" | "failed";
  sort_order: number;
  preview_url?: string | null;
  download_url?: string | null;
  created_at: string;
}

export interface Invite {
  id: string;
  project_id: string;
  token: string;
  client_email?: string | null;
  label: string | null;
  is_active: boolean;
  requires_passcode?: boolean;
  passcode_hint?: string | null;
  max_uses: number | null;
  use_count: number;
  expires_at: string | null;
  sent_at?: string | null;
  last_delivery_status?: "not_sent" | "sent" | "failed" | null;
  last_delivery_error?: string | null;
  created_at: string;
}

export interface Selection {
  id: string;
  invite_id: string;
  photo_id: string;
  project_id: string;
  is_selected: boolean;
  is_submitted: boolean;
  updated_at: string;
}

export interface GalleryPhoto {
  id: string;
  file_name: string;
  sort_order: number;
  preview_url: string | null;
  is_selected?: boolean;
}

export interface Gallery {
  invite_id: string;
  token: string;
  project_id: string;
  project_name: string;
  client_name: string;
  event_name: string;
  status: Project["status"];
  requires_passcode?: boolean;
  passcode_verified?: boolean;
  photos: GalleryPhoto[];
}

export interface UploadSession {
  id: string;
  project_id: string;
  created_by: string;
  total_files: number;
  uploaded_files: number;
  failed_files: number;
  status: string;
  helper_version: string | null;
  created_at: string;
}

export interface PaginatedList<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// ── Admin types ───────────────────────────────────────────────────────────────

export interface PlatformStats {
  total_users: number;
  total_orgs: number;
  total_projects: number;
  total_photos: number;
  active_invites: number;
}

export interface UserAdminView {
  id: string;
  email: string;
  full_name: string;
  studio_name: string;
  is_suspended: boolean;
  org_name: string | null;
  org_plan: string | null;
  created_at: string;
}

export interface OrgAdminView {
  id: string;
  name: string;
  slug: string;
  plan: string;
  owner_email: string | null;
  member_count: number;
  project_count: number;
  created_at: string;
}

export interface OrgMemberView {
  user_id: string;
  email: string;
  role: string;
  joined_at: string;
}

export interface OrgAdminDetail extends OrgAdminView {
  members: OrgMemberView[];
}

export interface ProjectAdminView {
  id: string;
  name: string;
  status: string;
  photo_count: number;
  created_at: string;
}

export interface UserAdminDetail {
  id: string;
  email: string;
  full_name: string;
  studio_name: string;
  is_suspended: boolean;
  created_at: string;
  org: OrgAdminView | null;
  recent_projects: ProjectAdminView[];
}

export interface AuditLogView {
  id: string;
  actor_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  org_id: string | null;
  meta: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
}

export interface OrgMember {
  user_id: string;
  email: string;
  full_name: string;
  role: "owner" | "editor" | "viewer";
  joined_at: string;
}

export interface TeamInvitePreview {
  org_name: string;
  inviter_name: string;
  invited_email: string;
  role: "editor" | "viewer";
}

export type LimitState = "ok" | "near_limit" | "capped";

export interface BillingPlan {
  code: string;
  name: string;
  audience: string;
  price_inr: number;
  period: string;
  gst_note: string;
  best_for: string;
  selector_session_limit: number;
  image_limit?: number | null;
  storage_gb_limit?: number | null;
  active_events_limit?: number | null;
}

export interface BillingPlansResponse {
  trial_policy: string;
  plans: BillingPlan[];
}

export interface UsageSummary {
  plan_code: string;
  selector_session_limit: number;
  used_selector_sessions: number;
  active_events: number;
  total_images: number;
  total_invites: number;
}

export interface CheckoutOrder {
  provider: string;
  order_id: string;
  amount_paise: number;
  currency: string;
  plan_code: string;
}

export interface PaymentStatus {
  status: string;
  message: string;
  plan_code: string;
  activated_at: string;
}

export interface HelperConnectInitResponse {
  connect_code: string;
  expires_in_seconds: number;
  launch_url: string;
}

export interface HelperConnectExchangePayload {
  connect_code: string;
}

export type AuthFailureReason =
  | "token_malformed"
  | "token_expired"
  | "token_invalid_claims"
  | "token_invalid_signature"
  | "token_invalid_algorithm"
  | "token_validation_failed"
  | "auth_header_invalid"
  | "token_missing_sub"
  | "account_suspended";
