package com.shanaka.Jewellery_store.model;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "order_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(name = "variant_color", nullable = false, length = 50)
    private String variantColor;

    @Column(name = "variant_size", length = 50)
    private String variantSize;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    @Column(name = "item_code", length = 100)
    private String itemCode;

    // Final per-unit price (discounted product price + addons) locked at purchase time
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    // Selected package details
    @Column(name = "package_option_id")
    private Long packageOptionId;

    @Column(name = "package_category_title", length = 150)
    private String packageCategoryTitle;

    @Column(name = "package_name", length = 150)
    private String packageName;

    @Column(name = "package_image", columnDefinition = "TEXT")
    private String packageImage;

    @Builder.Default
    @Column(name = "package_extra_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal packageExtraPrice = BigDecimal.ZERO;

    // Customization messages, notes, and S3 image URL
    @Column(name = "front_message", columnDefinition = "TEXT")
    private String frontMessage;

    @Column(name = "back_message", columnDefinition = "TEXT")
    private String backMessage;

    @Column(name = "additional_notes", columnDefinition = "TEXT")
    private String additionalNotes;

    @Builder.Default
    @Column(name = "custom_message_extra_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal customMessageExtraPrice = BigDecimal.ZERO;

    @Builder.Default
    @ElementCollection
    @CollectionTable(
            name = "order_item_uploaded_images",
            joinColumns = @JoinColumn(name = "order_item_id")
    )
    @Column(name = "image_url", columnDefinition = "TEXT", nullable = false)
    private List<String> uploadedImageUrls = new ArrayList<>();

    @Column(name = "uploaded_image_url", columnDefinition = "TEXT")
    private String uploadedImageUrl;
}