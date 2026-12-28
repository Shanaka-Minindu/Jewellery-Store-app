"use client";

import React, { useEffect, useState } from "react";
import { Database, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  BackupStatusResponse,
  fetchLatestBackup,
  triggerDatabaseBackup,
} from "@/lib/backupApi";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const idx = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, idx)).toFixed(1)} ${units[idx]}`;
}

function nextBackupText(nextAt: string): string {
  const next = new Date(nextAt);
  return next.getTime() <= Date.now() ? ", next one due now" : `, next ${next.toLocaleString()}`;
}

export const BackupNowCard: React.FC = () => {
  const [status, setStatus] = useState<BackupStatusResponse | null>(null);
  const [isBackingUp, setIsBackingUp] = useState(false);

  useEffect(() => {
    fetchLatestBackup()
      .then(setStatus)
      .catch(() => {
        // Leave empty if not configured yet
      });
  }, []);

  const handleBackupNow = async () => {
    if (isBackingUp) return;
    setIsBackingUp(true);
    try {
      const result = await triggerDatabaseBackup();
      setStatus(result);
      toast.success(result.message || "Database backup uploaded to S3.");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to run database backup.";
      toast.error(msg);
    } finally {
      setIsBackingUp(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white border border-gray-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shrink-0">
          <Database className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-gray-900">S3 Database Backup</h2>
          <p className="text-sm text-gray-500">
            {status?.uploadedAt
              ? `Latest: ${new Date(status.uploadedAt).toLocaleString()} (${formatBytes(status.sizeBytes)}${
                  status.source ? `, ${status.source.toLowerCase()}` : ""
                })`
              : status?.message || "Saves a copy of the whole database to S3."}
          </p>
          {status?.intervalHours && (
            <p className="text-sm text-gray-500">
              {`Automatic: every ${status.intervalHours} hours`}
              {status.nextAutomaticAt && nextBackupText(status.nextAutomaticAt)}
            </p>
          )}
          {status?.lastError && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {status.lastError}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={handleBackupNow}
        disabled={isBackingUp}
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gray-900 px-5 py-3 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-60 transition cursor-pointer shrink-0"
      >
        <RefreshCw className={`w-4 h-4 ${isBackingUp ? "animate-spin" : ""}`} />
        {isBackingUp ? "Backing up..." : "Backup Now"}
      </button>
    </div>
  );
};