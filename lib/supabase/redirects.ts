export const AUTH_CALLBACK_PATH = "/auth/callback";

export function buildAuthCallbackUrl(next = "/") {
  const url = new URL(AUTH_CALLBACK_PATH, "http://localhost");
  url.searchParams.set("next", next);
  return url.pathname + url.search;
}

export function buildSignInRedirectUrl(next = "/dashboard") {
  return buildAuthCallbackUrl(next);
}

export function buildPasswordResetRedirectUrl() {
  return buildAuthCallbackUrl("/reset-password");
}
