package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.BackupResponseDto;
import com.shanaka.Jewellery_store.service.DatabaseBackupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    public ResponseEntity<?> triggerBackup() {
        System.out.println("backupcalled");
        try {
            return ResponseEntity.ok(databaseBackupService.triggerBackup("MANUAL"));
        } catch (Throwable t) {
            t.printStackTrace();
            return ResponseEntity.status(500).body(t.getClass().getName() + ": " + t.getMessage());
        }
    }
}