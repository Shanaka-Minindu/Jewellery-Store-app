package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.BackupResponseDto;
import com.shanaka.Jewellery_store.repo.ProductRepo;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.model.S3Exception;

import java.io.File;
import java.io.IOException;
import java.io.OutputStream;
import java.io.RandomAccessFile;
import java.net.HttpURLConnection;
import java.net.URI;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;
import java.util.stream.Stream;
import java.util.zip.GZIPOutputStream;

/**
 * Saves the whole MySQL database to S3, on request and automatically.
 * Each backup is kept as its own file, and "latest" is a copy of the newest one.
 * To load a backup into a database, see scripts/restore-db.sh.
 */
@Slf4j
@Service
public class DatabaseBackupService {

    public static final String MANUAL = "MANUAL";
    public static final String AUTOMATIC = "AUTOMATIC";

    private static final Duration RETRY_AFTER_FAILURE = Duration.ofMinutes(30);
    private static final long DUMP_TIMEOUT_MINUTES = 10;
    private static final String SOURCE_METADATA = "backup-source";

    private final ReentrantLock backupLock = new ReentrantLock();
    private final S3Client s3;
    private final ProductRepo productRepo;
    private final String bucket;
    private final String prefix;
    private final boolean automatic;
    private final Duration interval;
    private final String mysqldumpPath;
    private final String datasourceUrl;
    private final String dbUser;
    private final String dbPassword;

    private volatile Instant lastFailureAt;
    private volatile String lastError;

    @Autowired
    public DatabaseBackupService(
            ProductRepo productRepo,
            @Value("${app.backup.s3-bucket:}") String bucket,
            @Value("${app.backup.s3-region:us-east-1}") String region,
            @Value("${app.backup.prefix:backups/jstore}") String prefix,
            @Value("${app.backup.automatic:true}") boolean automatic,
            @Value("${app.backup.interval-hours:12}") long intervalHours,
            @Value("${app.backup.mysqldump-path:mysqldump}") String mysqldumpPath,
            @Value("${aws.s3.access-key}") String accessKey,
            @Value("${aws.s3.secret-key}") String secretKey,
            @Value("${spring.datasource.url}") String datasourceUrl,
            @Value("${spring.datasource.username}") String dbUser,
            @Value("${spring.datasource.password}") String dbPassword
    ) {
        this(S3Client.builder()
                        .region(Region.of(region))
                        .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create(accessKey, secretKey)))
                        .build(),
                productRepo, bucket, prefix, automatic, Duration.ofHours(intervalHours),
                mysqldumpPath, datasourceUrl, dbUser, dbPassword);
    }

    /** Lets tests pass in a fake S3. */
    public DatabaseBackupService(S3Client s3, ProductRepo productRepo, String bucket, String prefix, boolean automatic,
                                 Duration interval, String mysqldumpPath, String datasourceUrl,
                                 String dbUser, String dbPassword) {
        this.s3 = s3;
        this.productRepo = productRepo;
        this.bucket = bucket.trim();
        this.prefix = prefix;
        this.automatic = automatic;
        this.interval = interval;
        this.mysqldumpPath = mysqldumpPath;
        this.datasourceUrl = datasourceUrl;
        this.dbUser = dbUser;
        this.dbPassword = dbPassword;
    }

    /**
     * Looks every few minutes whether the newest backup in S3 is old enough. Going by the file in S3, not by
     * a timer, means that restarts don't reset the 12 hours and a backup missed while offline is made up for.
     */
    @Scheduled(initialDelay = 1, fixedDelay = 5, timeUnit = TimeUnit.MINUTES)
    public void backUpIfDue() {
        if (!automatic || bucket.isEmpty()) return;
        if (lastFailureAt != null && Instant.now().isBefore(lastFailureAt.plus(RETRY_AFTER_FAILURE))) return;

        try {
            HeadObjectResponse latest = findLatest();
            if (latest != null && Instant.now().isBefore(latest.lastModified().plus(interval))) return;

            // A new server starts with an empty shop. Don't let that replace the backup it is about to be restored from.
            if (productRepo.count() == 0) {
                log.warn("Automatic backup skipped: this database has no products.");
                return;
            }
            triggerBackup(AUTOMATIC);
        } catch (ResponseStatusException e) {
            if (e.getStatusCode() != HttpStatus.CONFLICT) recordFailure(e.getReason(), e);
        } catch (Exception e) {
            recordFailure(describe(e), e);
        }
    }

    public BackupResponseDto triggerBackup(String source) {
        if (bucket.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "No backup bucket is set. Add AWS_S3_BACKUP_BUCKET to the backend settings.");
        }
        if (!backupLock.tryLock()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A database backup is already in progress.");
        }

        Path dump = null;
        Path zipped = null;
        try {
            requirePrivateBucket();

            // Temp files are readable only by the user running the backend.
            dump = Files.createTempFile("jstore-", ".sql");
            zipped = Files.createTempFile("jstore-", ".sql.gz");
            dumpDatabase(dump);
            try (OutputStream out = new GZIPOutputStream(Files.newOutputStream(zipped))) {
                Files.copy(dump, out);
            }

            Instant now = Instant.now();
            String snapshotKey = "%s/%s/jstore-%s-%s.sql.gz".formatted(prefix,
                    DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneOffset.UTC).format(now),
                    DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH-mm-ss'Z'").withZone(ZoneOffset.UTC).format(now),
                    source.toLowerCase());
            upload(snapshotKey, zipped, source);
            upload(latestKey(), zipped, source);

            lastFailureAt = null;
            lastError = null;
            log.info("{} database backup saved to S3 as {}", source, snapshotKey);
            return status(now, Files.size(zipped), source, "Backup saved to S3.").snapshotKey(snapshotKey).build();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "The backup was interrupted.", e);
        } catch (Exception e) {
            log.error("Database backup failed", e);
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, describe(e), e);
        } finally {
            deleteQuietly(dump);
            deleteQuietly(zipped);
            backupLock.unlock();
        }
    }

    public BackupResponseDto getLatestBackupInfo() {
        if (bucket.isEmpty()) {
            return BackupResponseDto.builder().message("Backups are off: no backup bucket is set.").build();
        }
        try {
            HeadObjectResponse latest = findLatest();
            return latest == null
                    ? status(null, 0, null, "No backup exists yet.").build()
                    : status(latest.lastModified(), latest.contentLength(), latest.metadata().get(SOURCE_METADATA),
                            "Latest backup found.").build();
        } catch (SdkException e) {
            log.warn("Could not read the latest backup from S3: {}", e.getMessage());
            return BackupResponseDto.builder()
                    .message("Couldn't check the latest backup.")
                    .lastError(lastError != null ? lastError : describe(e))
                    .build();
        }
    }

    private BackupResponseDto.BackupResponseDtoBuilder status(Instant at, long size, String source, String message) {
        return BackupResponseDto.builder()
                .bucket(bucket)
                .latestKey(latestKey())
                .uploadedAt(at)
                .sizeBytes(size)
                .source(source)
                .message(message)
                .lastError(lastError)
                .intervalHours(automatic ? interval.toHours() : null)
                .nextAutomaticAt(automatic && at != null ? at.plus(interval) : null);
    }

    private String latestKey() {
        return prefix + "/jstore-latest.sql.gz";
    }

    /** Null when there is no backup yet. */
    private HeadObjectResponse findLatest() {
        try {
            return s3.headObject(r -> r.bucket(bucket).key(latestKey()));
        } catch (S3Exception e) {
            if (e.statusCode() == 404) return null;
            throw e;
        }
    }

    private void upload(String key, Path file, String source) {
        s3.putObject(r -> r.bucket(bucket).key(key).contentType("application/gzip")
                .metadata(Map.of(SOURCE_METADATA, source)), RequestBody.fromFile(file));
    }

    /**
     * A backup holds every customer's details, so it must never sit where anyone can download it. Uploads a
     * harmless file next to the backups and tries to open it without signing in.
     */
    private void requirePrivateBucket() throws IOException {
        String key = prefix + "/privacy-check.txt";
        s3.putObject(r -> r.bucket(bucket).key(key), RequestBody.fromString("Checks that backups are private."));
        URL url = s3.utilities().getUrl(r -> r.bucket(bucket).key(key));

        HttpURLConnection connection = (HttpURLConnection) url.openConnection();
        connection.setConnectTimeout(10_000);
        connection.setReadTimeout(10_000);
        try {
            int code = connection.getResponseCode();
            if (code != 403 && code != 401) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, code == 200
                        ? "Backup stopped: files in the backup bucket can be downloaded by anyone. Use a private bucket."
                        : "Backup stopped: couldn't confirm that the backup bucket is private (S3 answered " + code + ").");
            }
        } finally {
            connection.disconnect();
        }
    }

    private void dumpDatabase(Path target) throws IOException, InterruptedException {
        URI db = URI.create(datasourceUrl.substring("jdbc:".length()));
        Path errors = Files.createTempFile("jstore-dump-", ".log");
        try {
            ProcessBuilder builder = new ProcessBuilder(List.of(
                    findMysqldump(),
                    "--protocol=TCP",
                    "--host=" + db.getHost(),
                    "--port=" + (db.getPort() == -1 ? 3306 : db.getPort()),
                    "--user=" + dbUser,
                    "--single-transaction", "--routines", "--triggers", "--hex-blob",
                    "--no-tablespaces", "--set-gtid-purged=OFF",
                    "--default-character-set=utf8mb4",
                    db.getPath().substring(1)));
            // Not on the command line, where other users of the server could see it.
            builder.environment().put("MYSQL_PWD", dbPassword);
            builder.redirectOutput(target.toFile()).redirectError(errors.toFile());

            Process process = builder.start();
            if (!process.waitFor(DUMP_TIMEOUT_MINUTES, TimeUnit.MINUTES)) {
                process.destroyForcibly();
                throw new IOException("Reading the database took too long.");
            }
            if (process.exitValue() != 0 || !endsWithCompletionMark(target)) {
                log.error("mysqldump failed ({}): {}", process.exitValue(), Files.readString(errors));
                throw new IOException("Reading the database failed. See the backend log for the reason.");
            }
        } finally {
            deleteQuietly(errors);
        }
    }

    /** mysqldump writes this as its last line, so a cut-off file is never kept as a good backup. */
    private static boolean endsWithCompletionMark(Path dump) throws IOException {
        try (RandomAccessFile file = new RandomAccessFile(dump.toFile(), "r")) {
            byte[] tail = new byte[(int) Math.min(200, file.length())];
            file.seek(file.length() - tail.length);
            file.readFully(tail);
            return new String(tail, StandardCharsets.UTF_8).contains("-- Dump completed");
        }
    }

    /** IntelliJ doesn't pass on the terminal's PATH, so the usual install folders are tried as well. */
    private String findMysqldump() throws IOException {
        if (mysqldumpPath.contains(File.separator)) return mysqldumpPath;
        return Stream.concat(
                        Stream.of(System.getenv().getOrDefault("PATH", "").split(File.pathSeparator)),
                        Stream.of("/usr/local/mysql/bin", "/opt/homebrew/bin", "/usr/local/bin", "/usr/bin"))
                .map(folder -> Path.of(folder, mysqldumpPath))
                .filter(Files::isExecutable)
                .findFirst()
                .orElseThrow(() -> new IOException("mysqldump was not found. Install the MySQL client or set MYSQLDUMP_PATH."))
                .toString();
    }

    private void recordFailure(String message, Exception e) {
        lastFailureAt = Instant.now();
        lastError = message;
        log.error("Automatic database backup failed, trying again in {} minutes: {}",
                RETRY_AFTER_FAILURE.toMinutes(), message, e);
    }

    private static String describe(Exception e) {
        if (e instanceof S3Exception s3Error) {
            return switch (s3Error.statusCode()) {
                case 403 -> "S3 refused access to the backup bucket. Check the permissions of the AWS key.";
                case 404 -> "The backup bucket doesn't exist.";
                case 301 -> "The backup bucket is in another region. Check AWS_S3_BACKUP_REGION.";
                default -> "S3 returned an error (" + s3Error.statusCode() + ").";
            };
        }
        if (e instanceof SdkException) return "Couldn't reach S3.";
        return e instanceof IOException && e.getMessage() != null ? e.getMessage() : "The backup failed.";
    }

    private static void deleteQuietly(Path file) {
        if (file == null) return;
        try {
            Files.deleteIfExists(file);
        } catch (IOException e) {
            log.warn("Could not delete temporary backup file {}", file);
        }
    }
}
