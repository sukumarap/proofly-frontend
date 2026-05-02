"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/layout/user-menu";
import { useHelperApp } from "@/hooks/use-helper-app";

export function Topbar() {
  const { actionLabel, handlePrimaryAction } = useHelperApp();

  return (
    <header className="flex h-16 items-center justify-end gap-3 border-b border-border bg-background/50 px-8 backdrop-blur-md">
      <Button variant="secondary" size="sm" className="gap-2 rounded-xl" onClick={() => void handlePrimaryAction()}>
        <Download className="h-4 w-4" />
        {actionLabel}
      </Button>
      <UserMenu />
    </header>
  );
}
