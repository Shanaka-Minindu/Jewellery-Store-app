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
    private String source; // "MANUAL" or "SCHEDULED"
    private String message;
}