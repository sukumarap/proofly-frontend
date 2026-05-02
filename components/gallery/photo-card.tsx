"use client";

import { Check } from "lucide-react";
import type { GalleryPhoto } from "@/types";

interface PhotoCardProps {
  photo: GalleryPhoto;
  isSelected: boolean;
  disabled?: boolean;
  onToggle: (photoId: string, isSelected: boolean) => Promise<void>;
  onView: (photoId: string) => void;
}

export function PhotoCard({ photo, isSelected, disabled = false, onToggle, onView }: PhotoCardProps) {
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    const next = !isSelected;
    onToggle(photo.id, next).catch(() => {
      // Parent handles optimistic rollback + toast.
    });
  };

  return (
    <div className="group relative aspect-square overflow-hidden rounded-2xl border-2 border-transparent transition-all duration-300 hover:shadow-soft">
      {/* View Trigger (Main Image) */}
      <button
        onClick={() => onView(photo.id)}
        className="h-full w-full outline-none"
        aria-label={`View ${photo.file_name}`}
      >
        {photo.preview_url ? (
          <img
            src={photo.preview_url}
            alt={photo.file_name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted text-[10px] font-bold text-muted-foreground/30">
            {photo.file_name}
          </div>
        )}
      </button>

      {/* Select Target (Corner Circle) */}
      <button
        onClick={handleToggle}
        disabled={disabled}
        className={`absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-300 ${
          isSelected
            ? "border-emerald-200 bg-emerald-500 text-white scale-110"
            : "border-white/40 bg-black/20 text-white backdrop-blur-md hover:bg-black/40 hover:scale-105"
        } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
        aria-label={isSelected ? "Deselect photo" : "Select photo"}
      >
        <Check className={`h-5 w-5 transition-all duration-500 ${isSelected ? "scale-100 rotate-0" : "scale-50 opacity-0 -rotate-45 group-hover:opacity-100 group-hover:scale-100 group-hover:rotate-0"}`} strokeWidth={3} />
      </button>

      {/* Selection State Overlay (Subtle) */}
      {isSelected && (
        <div className="pointer-events-none absolute inset-0 bg-emerald-500/10 ring-4 ring-inset ring-emerald-500/30 rounded-2xl transition-all duration-300" />
      )}
    </div>
  );
}
