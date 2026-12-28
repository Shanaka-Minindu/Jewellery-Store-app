package com.shanaka.Jewellery_store.dto;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;

@Data
@Builder
public class BackupResponseDto {
    private String bucket;
    private String latestKey;
    private String snapshotKey;
    private long sizeBytes;
    private Instant uploadedAt;
    private String source; // "MANUAL" or "AUTOMATIC"
    private Instant nextAutomaticAt;
    private Long intervalHours; // null when automatic backups are off
    private String lastError; // why the last automatic backup failed
    private String message;
}