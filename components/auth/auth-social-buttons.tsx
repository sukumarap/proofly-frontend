"use client";

import { Button } from "@/components/ui/button";

type AuthSocialButtonsProps = {
  isLoading: boolean;
  onGoogle: () => Promise<void> | void;
  onFacebook: () => Promise<void> | void;
};

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.35 11.1h-9.18v2.98h5.27c-.46 2.34-2.46 3.02-3.72 3.02-2.2 0-4.48-1.74-4.48-4.66 0-2.84 2.16-4.71 4.49-4.71 1.79 0 2.85 1.14 2.85 1.14l2.12-2.1s-1.8-1.95-5.11-1.95C9.62 4.82 6 8.04 6 12.35c0 4.14 3.37 7.34 7.42 7.34 3.56 0 7.06-2.44 7.06-7.38 0-.84-.13-1.21-.13-1.21Z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M13.7 21v-8.2h2.77l.41-3.2H13.7V7.55c0-.92.26-1.55 1.58-1.55h1.69V3.14c-.29-.04-1.29-.14-2.45-.14-2.42 0-4.08 1.48-4.08 4.2V9.6H7.68v3.2h2.76V21h3.26Z"
      />
    </svg>
  );
}

export function AuthSocialButtons({ isLoading, onGoogle, onFacebook }: AuthSocialButtonsProps) {
  return (
    <div className="grid gap-2">
      <Button type="button" variant="outline" className="h-11 w-full gap-2 border-white/10 bg-white/5 text-white hover:bg-white/10" onClick={onGoogle} disabled={isLoading}>
        <GoogleIcon />
        Continue with Google
      </Button>
      <Button type="button" variant="outline" className="h-11 w-full gap-2 border-white/10 bg-white/5 text-white hover:bg-white/10" onClick={onFacebook} disabled={isLoading}>
        <FacebookIcon />
        Continue with Facebook
      </Button>
    </div>
  );
}
