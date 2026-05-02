"use client";

import { toast as sonnerToast } from "sonner";

/**
 * Global toast trigger. Uses sonner under the hood.
 * Import this hook instead of calling sonner directly.
 */
export function useToast() {
  return {
    success: (message: string, description?: string) =>
      sonnerToast.success(message, { description }),
    error: (message: string, description?: string) =>
      sonnerToast.error(message, { description }),
    info: (message: string, description?: string) =>
      sonnerToast.info(message, { description }),
    dismiss: sonnerToast.dismiss,
  };
}

// Also export a module-level toast for use outside React components (e.g., in api.ts)
export const toast = {
  success: (message: string, description?: string) => sonnerToast.success(message, { description }),
  error: (message: string, description?: string) => sonnerToast.error(message, { description }),
  info: (message: string, description?: string) => sonnerToast.info(message, { description }),
};
