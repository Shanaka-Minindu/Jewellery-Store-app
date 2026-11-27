package com.shanaka.Jewellery_store.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(
        name = "product_size_variants",
        indexes = {
                @Index(name = "idx_size_variant_item_code", columnList = "itemCode")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductSizeVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 50)
    private String size; // e.g., "6", "7", "8", "S", "M", or "FREE SIZE"

    @Column(length = 25, nullable = false, unique = true)
    private String itemCode;

    @Column(nullable = false)
    private Integer quantity; // Stock quantity for this specific color + size

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal sellingPrice;

    @Column(precision = 10, scale = 2)
    private BigDecimal cost;

    @Column(precision = 5, scale = 2)
    private BigDecimal discount;

    @Column(precision = 10, scale = 2)
    private BigDecimal salePrice;

    @Column(nullable = false, name = "is_primary")
    private boolean isPrimary; // Default size selected for this color

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "color_variant_id", nullable = false)
    @JsonBackReference
    private ProductColorVariant colorVariant;
}