package com.shanaka.Jewellery_store;

import com.shanaka.Jewellery_store.repo.ProductRepo;
import com.shanaka.Jewellery_store.service.DatabaseBackupService;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mockito;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;

import java.io.ByteArrayInputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.zip.GZIPInputStream;

import static org.junit.jupiter.api.Assertions.*;

/** Uses a fake S3 server and a fake mysqldump, so no real database or bucket is touched. */
class DatabaseBackupTests {

    private static final String LATEST = "/shop-backups/backups/test/jstore-latest.sql.gz";

    @TempDir
    Path folder;

    private final Map<String, byte[]> stored = new ConcurrentHashMap<>();
    private final ProductRepo products = Mockito.mock(ProductRepo.class);
    private Instant lastModified = Instant.now();
    private boolean publicBucket;
    private HttpServer server;

    @BeforeEach
    void startFakeS3() throws Exception {
        Mockito.when(products.count()).thenReturn(4L);
        server = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        server.createContext("/", exchange -> {
            String path = exchange.getRequestURI().getPath();
            boolean signedIn = exchange.getRequestHeaders().containsKey("Authorization");
            byte[] body = exchange.getRequestBody().readAllBytes();
            int status = 200;
            if (!signedIn && !publicBucket) {
                status = 403;
            } else if (exchange.getRequestMethod().equals("PUT")) {
                stored.put(path, body);
            } else if (!stored.containsKey(path)) {
                status = 404;
            } else {
                exchange.getResponseHeaders().set("Last-Modified",
                        DateTimeFormatter.RFC_1123_DATE_TIME.withZone(ZoneOffset.UTC).format(lastModified));
            }
            exchange.sendResponseHeaders(status, -1);
            exchange.close();
        });
        server.start();
    }

    @AfterEach
    void stopFakeS3() {
        server.stop(0);
    }

    @Test
    void savesASnapshotAndTheLatestCopy() throws Exception {
        var result = service("echo 'CREATE TABLE a;'; echo '-- Dump completed on today'").triggerBackup("MANUAL");

        assertArrayEquals(stored.get(LATEST), stored.get("/shop-backups/" + result.getSnapshotKey()));
        String sql = new String(new GZIPInputStream(new ByteArrayInputStream(stored.get(LATEST))).readAllBytes());
        assertTrue(sql.startsWith("CREATE TABLE a;"));
        assertEquals("MANUAL", result.getSource());
        assertEquals(result.getUploadedAt().plus(Duration.ofHours(12)), result.getNextAutomaticAt());
    }

    @Test
    void refusesABucketThatAnyoneCanRead() {
        publicBucket = true;
        var error = assertThrows(ResponseStatusException.class,
                () -> service("echo '-- Dump completed'").triggerBackup("MANUAL"));
        assertTrue(error.getReason().contains("downloaded by anyone"));
        assertFalse(stored.containsKey(LATEST));
    }

    @Test
    void neverUploadsAFailedOrCutOffDump() {
        assertThrows(ResponseStatusException.class, () -> service("echo '-- Dump completed'; exit 2").triggerBackup("MANUAL"));
        assertThrows(ResponseStatusException.class, () -> service("echo 'CREATE TABLE a;'").triggerBackup("MANUAL"));
        assertFalse(stored.containsKey(LATEST));
    }

    @Test
    void automaticBackupRunsOnlyWhenTheLatestIsTwelveHoursOld() throws Exception {
        var service = service("echo '-- Dump completed'");
        stored.put(LATEST, new byte[0]);

        lastModified = Instant.now().minus(Duration.ofHours(11));
        service.backUpIfDue();
        assertEquals(1, stored.size());

        lastModified = Instant.now().minus(Duration.ofHours(12));
        service.backUpIfDue();
        assertTrue(stored.get(LATEST).length > 0);
        assertTrue(stored.keySet().stream().anyMatch(key -> key.endsWith("-automatic.sql.gz")));
    }

    @Test
    void anEmptyNewServerDoesNotReplaceTheBackup() throws Exception {
        Mockito.when(products.count()).thenReturn(0L);
        service("echo '-- Dump completed'").backUpIfDue();
        assertTrue(stored.isEmpty());
    }

    @Test
    void aFailedAutomaticBackupIsShownInTheDashboard() throws Exception {
        var service = service("exit 1");
        service.backUpIfDue();
        assertTrue(service.getLatestBackupInfo().getLastError().contains("Reading the database failed"));
    }

    private DatabaseBackupService service(String fakeDump) throws Exception {
        Path script = Files.writeString(folder.resolve("mysqldump"), "#!/bin/sh\n" + fakeDump + "\n");
        assertTrue(script.toFile().setExecutable(true));
        return new DatabaseBackupService(fakeS3Client(), products, "shop-backups", "backups/test", true,
                Duration.ofHours(12), script.toString(), "jdbc:mysql://localhost:3306/jstore?useSSL=false", "user", "pass");
    }

    private S3Client fakeS3Client() {
        return S3Client.builder()
                .endpointOverride(URI.create("http://127.0.0.1:" + server.getAddress().getPort()))
                .region(Region.US_EAST_1)
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")))
                .serviceConfiguration(c -> c.pathStyleAccessEnabled(true).chunkedEncodingEnabled(false))
                .build();
    }
}
