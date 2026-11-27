package com.shanaka.Jewellery_store.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "product_color_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductColorVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, name = "is_primary")
    private boolean isPrimary; // Default/primary color shown first on the frontend

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    @JsonBackReference
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "color_id", nullable = false)
    private ProductColor color;

    // Images belong to the COLOR variant, not to individual sizes
    @Builder.Default
    @OneToMany(mappedBy = "colorVariant", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ProductImage> images = new ArrayList<>();

    // Multiple sizes under this color (e.g., Size 6, 7, 8 or FREE_SIZE)
    @Builder.Default
    @OneToMany(mappedBy = "colorVariant", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private List<ProductSizeVariant> sizeVariants = new ArrayList<>();

    public void addImage(ProductImage image) {
        images.add(image);
        image.setColorVariant(this);
    }

    public void removeImage(ProductImage image) {
        images.remove(image);
        image.setColorVariant(null);
    }

    public void addSizeVariant(ProductSizeVariant sizeVariant) {
        sizeVariants.add(sizeVariant);
        sizeVariant.setColorVariant(this);
    }

    public void removeSizeVariant(ProductSizeVariant sizeVariant) {
        sizeVariants.remove(sizeVariant);
        sizeVariant.setColorVariant(null);
    }
}