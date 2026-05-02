"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, X, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GalleryPhoto } from "@/types";

interface LightboxProps {
  photos: GalleryPhoto[];
  initialIndex: number;
  onClose: () => void;
  selections: Record<string, boolean>;
  isSelectionLocked?: boolean;
  onToggle: (photoId: string, isSelected: boolean) => Promise<void>;
}

export function Lightbox({ photos, initialIndex, onClose, selections, isSelectionLocked = false, onToggle }: LightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0); // -1 for left, 1 for right
  const currentPhoto = photos[currentIndex];
  const isSelected = selections[currentPhoto.id] ?? false;
  const [isToggling, setIsToggling] = useState(false);
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex < photos.length - 1;
  const preloads = useMemo(() => {
    return [
      photos[currentIndex - 1]?.preview_url,
      photos[currentIndex + 1]?.preview_url,
    ].filter((value): value is string => Boolean(value));
  }, [photos, currentIndex]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") paginate(-1);
      if (e.key === "ArrowRight") paginate(1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentIndex, onClose]);

  const paginate = (newDirection: number) => {
    const nextIndex = currentIndex + newDirection;
    if (nextIndex >= 0 && nextIndex < photos.length) {
      setDirection(newDirection);
      setCurrentIndex(nextIndex);
    }
  };

  const handleToggle = async () => {
    if (isSelectionLocked) return;
    setIsToggling(true);
    try {
      await onToggle(currentPhoto.id, !isSelected);
    } finally {
      setIsToggling(false);
    }
  };

  useEffect(() => {
    preloads.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, [preloads]);

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 1000 : -1000,
      opacity: 0,
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      zIndex: 0,
      x: direction < 0 ? 1000 : -1000,
      opacity: 0,
    }),
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex flex-col bg-black"
    >
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/60 to-transparent">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="h-6 w-6" />
          </Button>
          <div>
            <div className="text-sm font-medium text-white">{currentPhoto.file_name}</div>
            <div className="text-[10px] text-white/60">
              {currentIndex + 1} of {photos.length}
            </div>
          </div>
        </div>
      </div>

      {/* Main Image Area */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={currentIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 },
            }}
            drag
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.9}
            onDragEnd={(e, { offset }) => {
              const horizontalThreshold = 110;
              const verticalCloseThreshold = 140;
              const swipe = offset.x;

              if (offset.y > verticalCloseThreshold) {
                onClose();
                return;
              }

              if (swipe < -horizontalThreshold) paginate(1);
              else if (swipe > horizontalThreshold) paginate(-1);
            }}
            className="absolute inset-0 flex items-center justify-center p-4 cursor-grab active:cursor-grabbing"
          >
            {currentPhoto.preview_url ? (
              <img
                src={currentPhoto.preview_url}
                alt={currentPhoto.file_name}
                className="max-h-full max-w-full object-contain pointer-events-none select-none shadow-2xl"
              />
            ) : (
              <div className="flex flex-col items-center gap-4 text-white/40">
                <Loader2 className="h-8 w-8 animate-spin" />
                <p>Loading image...</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows (Desktop) */}
        <div className="hidden md:block">
          {canGoPrev && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => paginate(-1)}
              className="absolute left-4 z-20 text-white hover:bg-white/10 h-12 w-12 rounded-full"
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>
          )}
          {canGoNext && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => paginate(1)}
              className="absolute right-4 z-20 text-white hover:bg-white/10 h-12 w-12 rounded-full"
            >
              <ChevronRight className="h-8 w-8" />
            </Button>
          )}
        </div>
      </div>

      {/* Bottom Bar: Selection Trigger */}
      <div className="absolute bottom-0 left-0 right-0 p-8 flex justify-center bg-gradient-to-t from-black/60 to-transparent">
        <Button
          onClick={handleToggle}
          disabled={isToggling || isSelectionLocked}
          className={`h-14 px-10 rounded-2xl text-lg font-bold shadow-2xl transition-all duration-300 ${
            isSelected
              ? "bg-emerald-500 text-white hover:bg-emerald-600 scale-105"
              : "bg-white text-black hover:bg-white/90"
          }`}
        >
          {isToggling ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : isSelectionLocked ? (
            "Selections Locked"
          ) : isSelected ? (
            <>
              <Check className="mr-2 h-6 w-6" strokeWidth={3} />
              Selected
            </>
          ) : (
            "Select Photo"
          )}
        </Button>
      </div>

      {/* Preload adjacent images */}
      <div className="hidden">
        {preloads.map((src) => (
          <img key={src} src={src} alt="" />
        ))}
      </div>
    </motion.div>
  );
}
