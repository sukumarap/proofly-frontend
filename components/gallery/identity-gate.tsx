"use client";

import { useState } from "react";
import { ArrowRight, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";

interface IdentityGateProps {
  projectName: string;
  onContinue: (name: string) => void;
}

export function IdentityGate({ projectName, onContinue }: IdentityGateProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onContinue(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md space-y-10">
        <div className="text-center">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/5 text-primary shadow-sm">
            <Camera className="h-10 w-10" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{projectName}</h1>
          <p className="mt-3 text-muted-foreground font-medium">Welcome! Please enter your name to start selecting your photos.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-14 w-full rounded-2xl border border-border bg-card px-6 text-lg font-medium text-foreground placeholder-muted-foreground/40 outline-none transition-all focus:border-primary/30 focus:ring-4 focus:ring-primary/5 shadow-sm"
          />
          <Button
            type="submit"
            disabled={!name.trim()}
            className="h-14 w-full rounded-2xl bg-primary text-lg font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            Enter Gallery
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </form>
      </div>
    </div>
  );
}
