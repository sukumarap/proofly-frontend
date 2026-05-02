import { readFtueState } from "@/lib/ftue/store";

export function resolvePostAuthRoute(userId: string): string {
  const _state = readFtueState(userId);
  return "/dashboard";
}

export function resolveResumeOnboardingRoute(userId: string): string {
  const _state = readFtueState(userId);
  return "/dashboard";
}
