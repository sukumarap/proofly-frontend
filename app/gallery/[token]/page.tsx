"use client";

import { useEffect, useState } from "react";
import { Check, Loader2, Lock, Send, Clock, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PhotoCard } from "@/components/gallery/photo-card";
import { IdentityGate } from "@/components/gallery/identity-gate";
import { Lightbox } from "@/components/gallery/lightbox";
import { useGallery } from "@/hooks/use-gallery";
import { ApiError } from "@/lib/api";

export default function GalleryPage({ params }: { params: { token: string } }) {
  const { token } = params;
  const [selectorSessionId, setSelectorSessionId] = useState<string | null>(null);
  const { gallery, error, isLoading, toggleSelection, submitSelections, isSubmitting, verifyPasscode, isVerifyingPasscode } = useGallery(token, selectorSessionId);
  
  const [selections, setSelections] = useState<Record<string, boolean>>({});
  const [localIdentity, setLocalIdentity] = useState<string | null>(null);
  const [isIdentityLoading, setIsIdentityLoading] = useState(true);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  const isSessionCapError = error instanceof ApiError && error.code === "selector_session_limit_reached";

  // 1. Initialize identity and session from localStorage
  useEffect(() => {
    // Handle Identity (Name)
    const savedName = localStorage.getItem(`proofly_identity_${token}`);
    setLocalIdentity(savedName);

    // Handle Selector Session ID (Device)
    let sessionId = localStorage.getItem(`proofly_session_${token}`);
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem(`proofly_session_${token}`, sessionId);
    }
    setSelectorSessionId(sessionId);

    setIsIdentityLoading(false);
  }, [token]);

  // 2. Sync internal selections state with backend data
  useEffect(() => {
    if (gallery?.photos) {
      const initial: Record<string, boolean> = {};
      gallery.photos.forEach((p) => {
        if (p.is_selected) initial[p.id] = true;
      });
      setSelections(initial);
    }
  }, [gallery]);

  const handleIdentitySubmit = (name: string) => {
    localStorage.setItem(`proofly_identity_${token}`, name);
    setLocalIdentity(name);
  };

  const handleToggle = async (photoId: string, isSelected: boolean) => {
    try {
      await toggleSelection({ photoId, isSelected });
      setSelections(prev => ({ ...prev, [photoId]: isSelected }));
    } catch (err) {
      toast.error("Failed to save selection. Please check your connection.");
      throw err; // Allow PhotoCard to rollback
    }
  };

  const handleView = (photoId: string) => {
    const index = gallery?.photos.findIndex((p) => p.id === photoId);
    if (index !== undefined && index !== -1) {
      setSelectedPhotoIndex(index);
    }
  };

  const handleSubmit = async () => {
    try {
      await submitSelections();
      toast.success("Selections submitted successfully!");
    } catch (err) {
      toast.error("Failed to submit selections.");
    }
  };

  if (isLoading || isIdentityLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary/20" />
      </div>
    );
  }

  if (isSessionCapError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-600 shadow-sm">
            <AlertCircle className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Gallery device limit reached</h1>
          <p className="mt-2 text-muted-foreground font-medium">Please contact your photographer for access from this device. If you already opened this gallery on another device, continue there.</p>
        </div>
      </div>
    );
  }

  if (error || !gallery) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-red-500 shadow-sm">
            <AlertCircle className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Gallery not found</h1>
          <p className="mt-2 text-muted-foreground font-medium">This link may be invalid or has expired. Please contact your photographer.</p>
        </div>
      </div>
    );
  }

  if (gallery.requires_passcode && !gallery.passcode_verified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md w-full rounded-3xl border border-border bg-card p-10 shadow-soft">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-primary/5 text-primary">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Protected Gallery</h1>
          <p className="mt-2 text-sm text-muted-foreground font-medium">Enter the PIN provided by your photographer to continue.</p>
          <div className="mt-8 space-y-4">
            <Input
              className="h-12 rounded-xl text-center text-lg font-bold tracking-[0.5em] border-border focus:ring-primary/20"
              placeholder="••••"
              value={passcode}
              onChange={(event) => setPasscode(event.target.value)}
              onKeyDown={async (event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  if (!selectorSessionId) return;
                  try {
                    setPasscodeError(null);
                    await verifyPasscode({ passcode });
                  } catch {
                    setPasscodeError("Incorrect PIN. Please try again.");
                  }
                }
              }}
            />
            {passcodeError && <p className="text-xs text-red-500 font-bold tracking-wide uppercase">{passcodeError}</p>}
            <Button
              className="w-full h-12 rounded-xl font-bold shadow-md"
              disabled={!passcode.trim() || isVerifyingPasscode}
              onClick={async () => {
                if (!selectorSessionId) return;
                try {
                  setPasscodeError(null);
                  await verifyPasscode({ passcode });
                } catch {
                  setPasscodeError("Incorrect PIN. Please try again.");
                }
              }}
            >
              {isVerifyingPasscode ? "Verifying..." : "Unlock Gallery"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Identity Gate: Show if neither invite has client_name NOR we have a local identity
  if (!gallery.client_name && !localIdentity) {
    return <IdentityGate projectName={gallery.project_name} onContinue={handleIdentitySubmit} />;
  }

  // State-based rendering
  if (gallery.status === "UPCOMING" || gallery.status === "UPLOADING") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-muted text-muted-foreground">
            <Clock className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Photos coming soon</h1>
          <p className="mt-2 text-muted-foreground font-medium">Your photographer is still preparing the gallery. We'll let you know when it's ready!</p>
        </div>
      </div>
    );
  }

  if (gallery.status === "EXPIRED") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 text-center">
        <div className="max-w-md">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-muted text-muted-foreground opacity-50">
            <Clock className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight opacity-50">Gallery expired</h1>
          <p className="mt-2 text-muted-foreground font-medium">This gallery is no longer active. Please contact your photographer for access.</p>
        </div>
      </div>
    );
  }

  const selectedCount = Object.values(selections).filter(Boolean).length;
  const isCompleted = gallery.status === "COMPLETED";

  return (
    <div className="min-h-screen bg-background pb-32 text-foreground">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 p-6 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <div className="min-w-0">
            <h1 className="text-xl font-bold leading-tight truncate">{gallery.project_name}</h1>
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/60 mt-0.5">{gallery.event_name || "Photo Selection"}</p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-bold text-foreground/80">
              {gallery.client_name || localIdentity}
            </div>
            {isCompleted && (
              <span className="flex items-center justify-end gap-1.5 text-[10px] font-bold uppercase tracking-widest text-emerald-600 mt-1">
                <Check className="h-3 w-3" strokeWidth={3} /> Submitted
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Grid */}
      <main className="mx-auto max-w-6xl p-6">
        {gallery.photos.length === 0 ? (
          <div className="flex h-[50vh] flex-col items-center justify-center text-center text-muted-foreground">
            <div className="mb-6 rounded-full bg-muted/50 p-6 animate-pulse">
              <Loader2 className="h-10 w-10 animate-spin opacity-20" />
            </div>
            <p className="font-medium">Waiting for photos to load...</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {gallery.photos.map((photo) => {
              const isSelected = selections[photo.id] ?? false;
              return (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  isSelected={isSelected}
                  disabled={isCompleted}
                  onToggle={isCompleted ? async () => {} : handleToggle}
                  onView={handleView}
                />
              );
            })}
          </div>
        )}
      </main>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedPhotoIndex !== null && gallery && (
          <Lightbox
            photos={gallery.photos}
            initialIndex={selectedPhotoIndex}
            onClose={() => setSelectedPhotoIndex(null)}
            selections={selections}
            isSelectionLocked={isCompleted}
            onToggle={handleToggle}
          />
        )}
      </AnimatePresence>

      {/* Floating Action Bar */}
      {!isCompleted && selectedCount > 0 && (
        <div className="fixed bottom-8 left-1/2 z-40 w-full max-w-md -translate-x-1/2 px-6">
          <div className="flex items-center justify-between rounded-3xl border border-border bg-card/90 p-4 shadow-2xl backdrop-blur-xl ring-1 ring-primary/5">
            <div className="pl-4">
              <div className="text-sm font-bold text-foreground">{selectedCount} Selected</div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">Ready to submit?</div>
            </div>
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="h-12 rounded-2xl bg-primary px-8 font-bold text-white shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            >
              {isSubmitting ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  Submit
                  <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Completed Success View overlay */}
      {isCompleted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 px-6 backdrop-blur-sm">
          <div className="text-center max-w-sm">
            <div className="mx-auto mb-8 flex h-24 w-24 items-center justify-center rounded-[2.5rem] bg-emerald-50 text-emerald-500 shadow-sm">
              <Check className="h-12 w-12" strokeWidth={3} />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Selections sent!</h1>
            <p className="mt-3 text-muted-foreground font-medium">
              Your photographer has been notified. You can still browse the gallery, but your choices are now locked.
            </p>
            <Button 
              variant="outline" 
              className="mt-10 rounded-xl h-11 px-8 font-bold border-border hover:bg-muted"
              onClick={() => window.location.reload()}
            >
              View Gallery
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
