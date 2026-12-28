import apiClient from "./axios";


export interface BackupStatusResponse {
  bucket: string;
  latestKey: string;
  snapshotKey?: string;
  sizeBytes: number;
  uploadedAt?: string;
  source?: string;
  nextAutomaticAt?: string;
  intervalHours?: number;
  lastError?: string;
  message: string;
}

export async function fetchLatestBackup(): Promise<BackupStatusResponse> {
  const { data } = await apiClient.get<BackupStatusResponse>('/admin/backups/latest');
  return data;
}

export async function triggerDatabaseBackup(): Promise<BackupStatusResponse> {
  const { data } = await apiClient.post<BackupStatusResponse>('/admin/backups/trigger');
  return data;
}