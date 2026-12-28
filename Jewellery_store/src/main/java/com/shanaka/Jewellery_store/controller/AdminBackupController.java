package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.BackupResponseDto;
import com.shanaka.Jewellery_store.service.DatabaseBackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/backups")
@RequiredArgsConstructor
public class AdminBackupController {

    private final DatabaseBackupService databaseBackupService;

    @GetMapping("/latest")
    public ResponseEntity<BackupResponseDto> getLatestBackup() {
        return ResponseEntity.ok(databaseBackupService.getLatestBackupInfo());
    }

    @PostMapping("/trigger")
    public ResponseEntity<BackupResponseDto> triggerBackup() {
        return ResponseEntity.ok(databaseBackupService.triggerBackup(DatabaseBackupService.MANUAL));
    }

    /** Sends the reason to the dashboard, which Spring leaves out by default. */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleFailure(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode())
                .body(Map.of("message", e.getReason() != null ? e.getReason() : "The backup failed."));
    }
}
