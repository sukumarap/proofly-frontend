"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { apiClient } from "@/lib/api";
import {
  helperAppDownloadUrl,
  isHelperConnected,
  isHelperDownloaded,
  launchHelperApp,
  markHelperConnected,
  markHelperDownloaded,
} from "@/lib/helper-app";

export function useHelperApp() {
  const [downloaded, setDownloaded] = useState(false);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    setDownloaded(isHelperDownloaded());
    setConnected(isHelperConnected());
  }, []);

  const actionLabel = useMemo(() => {
    if (!downloaded) return "Download Helper App";
    if (!connected) return "Connect Helper App";
    return "Open Helper App";
  }, [connected, downloaded]);

  const handleDownload = useCallback(() => {
    markHelperDownloaded();
    setDownloaded(true);
    window.open(helperAppDownloadUrl, "_blank", "noopener,noreferrer");
  }, []);

  const connect = useCallback(
    async (options?: { projectId?: string; projectName?: string }) => {
      const init = await apiClient.post<{ connect_code: string; expires_in_seconds: number }>("/v1/helper/connect/init", {
        project_id: options?.projectId ?? null,
        project_name: options?.projectName ?? null,
      });
      const apiBase = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

      launchHelperApp({
        connectCode: init.connect_code,
        apiBase,
        projectId: options?.projectId,
        projectName: options?.projectName,
      });

      markHelperConnected();
      setConnected(true);
      setDownloaded(true);
    },
    [],
  );

  const handlePrimaryAction = useCallback(async () => {
    if (!downloaded) {
      handleDownload();
      return;
    }

    await connect();
  }, [connect, downloaded, handleDownload]);

  return {
    downloaded,
    connected,
    actionLabel,
    helperAppDownloadUrl,
    handlePrimaryAction,
    handleDownload,
    connect,
  };
}
