package com.shanaka.Jewellery_store.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products", indexes = {
        @Index(name = "idx_product_title", columnList = "title")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(columnDefinition = "TEXT", name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ForUnder productUnderFor;

    @Builder.Default
    @Column(nullable = false, name = "is_new_arrival")
    private boolean isNewArrival =false;

    @Builder.Default
    @Column(nullable = false, name = "hide_price")
    private boolean hidePrice =false;

    @Builder.Default
    @Column(nullable = false, name = "is_hidden")
    private boolean isHidden = false;

    @Column(name = "video_url", columnDefinition = "TEXT")
    private String videoUrl;

    @Column( length = 150, name = "front_message_title")
    private String frontMessageTitle;

    @Builder.Default
    @Column(nullable = false, name = "allow_front_message")
    private boolean allowFrontMessage = false;

    @Column(columnDefinition = "TEXT", name = "about_packaging")
    private String aboutPackaging;

    @Column( length = 150, name = "back_message_title")
    private String backMessageTitle;

    @Builder.Default
    @Column(nullable = false, name = "allow_back_message")
    private boolean allowBackMessage = false;

    @Column(length = 150, name = "upload_image_title")
    private String uploadImageTitle;

    @Builder.Default
    @Column(nullable = false, name = "allow_image_upload")
    private boolean allowImageUpload = false;

    @Builder.Default
    @Column(nullable = false, name = "allowed_custom_image_count")
    private int allowedCustomImageCount = 0;

    @Column( length = 150, name = "additional_notes_title")
    private String additionalNotesTitle;

    @Builder.Default
    @Column(nullable = false, name = "additional_notes")
    private boolean allowAdditionalNotes = false;

    @Builder.Default
    @Column(nullable = false, precision = 10, scale = 2, name = "custom_message_price")
    private BigDecimal customMessagePrice = BigDecimal.ZERO;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    @JsonBackReference
    private Category category;

    @Builder.Default
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "product_package_categories",
            joinColumns = @JoinColumn(name = "product_id"),
            inverseJoinColumns = @JoinColumn(name = "package_category_id")
    )
    private List<PackageCategory> packageCategories = new ArrayList<>();

    // One-to-Many relationship mapping color variants to this product
    @Builder.Default
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonBackReference
    private List<ProductColorVariant> variants = new ArrayList<>();

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public void addVariant(ProductColorVariant variant) {
        variants.add(variant);
        variant.setProduct(this);
    }

    public void removeVariant(ProductColorVariant variant) {
        variants.remove(variant);
        variant.setProduct(null);
    }

    public void addPackageCategory(PackageCategory packageCategory) {
        if (packageCategory != null && !packageCategories.contains(packageCategory)) {
            packageCategories.add(packageCategory);
        }
    }

    public void removePackageCategory(PackageCategory packageCategory) {
        packageCategories.remove(packageCategory);
    }

    public void clearPackageCategories() {
        packageCategories.clear();
    }

    @PrePersist
    @PreUpdate
    private void normalizeCustomImageLimit() {
        if (!allowImageUpload) {
            allowedCustomImageCount = 0;
        } else if (allowedCustomImageCount <= 0) {
            allowedCustomImageCount = 1;
        }
    }
}