package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.BackupResponseDto;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.HeadObjectRequest;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.NoSuchKeyException;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

@Slf4j
@Service
public class DatabaseBackupService {

    private final ReentrantLock backupLock = new ReentrantLock();

    private final String bucket;
    private final String region;
    private final String latestKey;
    private final String prefix;
    private final String scriptPath;
    private final boolean useSdkUpload;
    private final S3Client s3Client;

    public DatabaseBackupService(
            @Value("${app.backup.s3-bucket:}") String bucket,
            @Value("${app.backup.s3-region:eu-central-1}") String region,
            @Value("${app.backup.latest-key:backups/jstore/jstore-latest.sql.gz}") String latestKey,
            @Value("${app.backup.prefix:backups/jstore}") String prefix,
            @Value("${app.backup.script-path:/opt/jewellery-store/backup-db.sh}") String scriptPath,
            @Value("${app.backup.use-sdk-upload:false}") boolean useSdkUpload,
            @Value("${AWS_S3_ACCESS_KEY:}") String accessKey,
            @Value("${AWS_S3_SECRET_KEY:}") String secretKey
    ) {
        this.bucket = bucket;
        this.region = region;
        this.latestKey = latestKey;
        this.prefix = prefix;
        this.scriptPath = scriptPath;
        this.useSdkUpload = useSdkUpload;

        if (!accessKey.isBlank() && !secretKey.isBlank()) {
            this.s3Client = S3Client.builder()
                    .region(Region.of(region))
                    .credentialsProvider(
                            StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey))
                    )
                    .build();
        } else {
            this.s3Client = S3Client.builder()
                    .region(Region.of(region))
                    .build();
        }
    }

    public BackupResponseDto triggerBackup(String source) {
        if (bucket == null || bucket.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Backup S3 bucket is not configured (AWS_S3_BACKUP_BUCKET)."
            );
        }

        if (!backupLock.tryLock()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A database backup is already in progress."
            );
        }

        try {
            if (!useSdkUpload) {
                return runScriptBackup(source);
            }
            return runSdkBackup(source);
        } finally {
            backupLock.unlock();
        }
    }

    public BackupResponseDto getLatestBackupInfo() {
        if (bucket == null || bucket.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Backup S3 bucket is not configured.");
        }

        try {
            HeadObjectResponse head = s3Client.headObject(HeadObjectRequest.builder()
                    .bucket(bucket)
                    .key(latestKey)
                    .build());

            return BackupResponseDto.builder()
                    .bucket(bucket)
                    .latestKey(latestKey)
                    .sizeBytes(head.contentLength())
                    .uploadedAt(head.lastModified())
                    .source("S3_HEAD")
                    .message("Latest backup found.")
                    .build();
        } catch (NoSuchKeyException e) {
            return BackupResponseDto.builder()
                    .bucket(bucket)
                    .latestKey(latestKey)
                    .sizeBytes(0L)
                    .message("No backup file exists yet.")
                    .build();
        }
    }

    private BackupResponseDto runScriptBackup(String source) {
        Path path = Path.of(scriptPath);
        if (!Files.isExecutable(path)) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Backup script is missing or not executable: " + scriptPath
            );
        }

        ProcessBuilder pb = new ProcessBuilder(path.toString());
        pb.redirectErrorStream(true);

        StringBuilder output = new StringBuilder();
        try {
            Process process = pb.start();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line).append('\n');
                }
            }

            boolean finished = process.waitFor(5, TimeUnit.MINUTES);
            if (!finished) {
                process.destroyForcibly();
                throw new ResponseStatusException(HttpStatus.GATEWAY_TIMEOUT, "Backup script timed out.");
            }
            if (process.exitValue() != 0) {
                log.error("Backup script failed ({}): {}", process.exitValue(), output);
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Backup script failed.");
            }
        } catch (IOException | InterruptedException e) {
            if (e instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to run backup script.");
        }

        BackupResponseDto latest = getLatestBackupInfo();
        return BackupResponseDto.builder()
                .bucket(bucket)
                .latestKey(latestKey)
                .sizeBytes(latest.getSizeBytes())
                .uploadedAt(latest.getUploadedAt() != null ? latest.getUploadedAt() : Instant.now())
                .source(source)
                .message("Database backup completed and uploaded to S3.")
                .build();
    }

    private BackupResponseDto runSdkBackup(String source) {
        Instant now = Instant.now();
        String stamp = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH-mm-ss'Z'")
                .withZone(ZoneOffset.UTC)
                .format(now);
        String day = DateTimeFormatter.ofPattern("yyyy-MM-dd")
                .withZone(ZoneOffset.UTC)
                .format(now);

        String snapshotKey = String.format("%s/%s/jstore-%s.sql.gz", prefix, day, stamp);
        Path tempFile;
        try {
            tempFile = Files.createTempFile("jstore-backup-", ".sql.gz");
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not create temp backup file.");
        }

        try {
            String dbHost = System.getenv().getOrDefault("DB_HOST", "127.0.0.1");
            String dbPort = System.getenv().getOrDefault("DB_PORT", "5432");
            String dbName = System.getenv().getOrDefault("DB_NAME", "jstore");
            String dbUser = System.getenv().getOrDefault("SPRING_DATASOURCE_USERNAME", "jewellery_user");
            String dbPass = System.getenv().getOrDefault("SPRING_DATASOURCE_PASSWORD", "");

            String shellCmd = String.format(
                    "PGPASSWORD=%s pg_dump -h %s -p %s -U %s -d %s --clean --if-exists --no-owner --no-privileges | gzip -9 > %s",
                    shellEscape(dbPass), shellEscape(dbHost), shellEscape(dbPort), shellEscape(dbUser),
                    shellEscape(dbName), shellEscape(tempFile.toString())
            );

            Process process = new ProcessBuilder("bash", "-lc", shellCmd).redirectErrorStream(true).start();
            if (!process.waitFor(5, TimeUnit.MINUTES) || process.exitValue() != 0) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "pg_dump failed.");
            }

            long size = Files.size(tempFile);

            s3Client.putObject(
                    PutObjectRequest.builder().bucket(bucket).key(snapshotKey).build(),
                    RequestBody.fromFile(tempFile)
            );
            s3Client.putObject(
                    PutObjectRequest.builder().bucket(bucket).key(latestKey).build(),
                    RequestBody.fromFile(tempFile)
            );

            return BackupResponseDto.builder()
                    .bucket(bucket)
                    .latestKey(latestKey)
                    .snapshotKey(snapshotKey)
                    .sizeBytes(size)
                    .uploadedAt(now)
                    .source(source)
                    .message("Backup uploaded to S3 and latest snapshot updated.")
                    .build();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            log.error("SDK backup upload failed", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "S3 backup upload failed.");
        } finally {
            try {
                Files.deleteIfExists(tempFile);
            } catch (IOException ignored) {
            }
        }
    }

    private String shellEscape(String val) {
        return "'" + val.replace("'", "'\\''") + "'";
    }
}