package com.shanaka.Jewellery_store.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Set;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Presigner s3Presigner;
    private final S3Client s3Client;

    private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
    );

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    @Value("${aws.s3.region}")
    private String region;

    public String generatePresignedUploadUrl(String fileName, String contentType) {
        return generatePresignedUploadUrl(fileName, contentType, "products");
    }

    public String generateOrderCustomizationUploadUrl(String fileName, String contentType) {
        String normalizedType = contentType == null ? "" : contentType.toLowerCase().trim();
        if (!ALLOWED_IMAGE_TYPES.contains(normalizedType)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Unsupported image type. Allowed types: JPEG, PNG, WEBP, GIF."
            );
        }
        return generatePresignedUploadUrl(fileName, normalizedType, "order-customizations");
    }

    public String generatePresignedUploadUrl(String fileName, String contentType, String folder) {
        String safeFolder = (folder == null || folder.isBlank())
                ? "uploads"
                : folder.replaceAll("^/+|/+$", "");

        String sanitizedName = sanitizeFileName(fileName);
        String uniqueFileName = safeFolder + "/" + UUID.randomUUID() + "_" + sanitizedName;

        PutObjectRequest objectRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(uniqueFileName)
                .contentType(contentType)
                .build();

        PutObjectPresignRequest presignRequest = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(15))
                .putObjectRequest(objectRequest)
                .build();

        return s3Presigner.presignPutObject(presignRequest).url().toString();
    }

    private String sanitizeFileName(String fileName) {
        if (fileName == null || fileName.isBlank()) {
            return "image.png";
        }
        return fileName.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    public String getPublicUrl(String fileName) {
        return String.format("https://%s.s3.%s.amazonaws.com/%s", bucketName, region, fileName);
    }

    // The file's key, or null when the address isn't a file in our own bucket
    public String keyInBucket(String url) {
        if (url == null) return null;
        String cleanUrl = url.trim().split("\\?")[0];
        int hostEnd = cleanUrl.indexOf(".amazonaws.com/");
        if (hostEnd < 0 || !cleanUrl.startsWith("https://" + bucketName + ".s3")) return null;
        String key = URLDecoder.decode(cleanUrl.substring(hostEnd + 15), StandardCharsets.UTF_8);
        return key.isBlank() ? null : key;
    }

    // Waits for the database change to succeed, so a failed save never loses a file that is still in use
    public void deleteFileAfterCommit(String url) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            deleteFileFromS3(url);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                deleteFileFromS3(url);
            }
        });
    }

    public void deleteFileFromS3(String imageUrl) {
        try {
            if (imageUrl == null || imageUrl.isBlank()) return;

            String fileKey = keyInBucket(imageUrl);
            if (fileKey == null) return;

            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileKey)
                    .build();

            s3Client.deleteObject(deleteRequest);
            System.out.println("Successfully deleted S3 file: " + fileKey);
        } catch (Exception e) {
            System.err.println("Failed to delete file from S3: " + e.getMessage());
        }
    }
}