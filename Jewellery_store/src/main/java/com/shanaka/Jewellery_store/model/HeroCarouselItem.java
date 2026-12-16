package com.shanaka.Jewellery_store.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "hero_carousel_items",
        indexes = {
                @Index(name = "idx_carousel_active_sort", columnList = "is_active, sort_order")
        }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HeroCarouselItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Size(max = 220, message = "Top text must be at most 220 characters")
    @Column(name = "top_text", length = 220)
    private String topText;

    @NotBlank(message = "Main title is required")
    @Size(max = 160, message = "Main title must be at most 160 characters")
    @Column(nullable = false, length = 160)
    private String mainTitle;

    @Size(max = 500, message = "Subheading must be at most 500 characters")
    @Column(length = 500)
    private String subHeading;

    @Size(max = 60, message = "Button text must be at most 60 characters")
    @Column(length = 60)
    private String buttonText;

    @Size(max = 500, message = "Redirect path must be at most 500 characters")
    @Column(length = 500)
    private String redirectPath;

    @Enumerated(EnumType.STRING)
    @Column(name = "media_type", nullable = false, length = 20)
    @Builder.Default
    private CarouselMediaType mediaType = CarouselMediaType.IMAGE;

    @NotBlank(message = "Media URL is required")
    @Column(name = "media_url", nullable = false, columnDefinition = "TEXT")
    private String mediaUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "text_align", nullable = false, length = 20)
    @Builder.Default
    private CarouselTextAlign textAlign = CarouselTextAlign.LEFT;

    // Font styles
    @Size(max = 80)
    @Column(name = "top_text_font_style", nullable = false, length = 80)
    @Builder.Default
    private String topTextFontStyle = "sans";

    @Size(max = 80)
    @Column(name = "title_font_style", nullable = false, length = 80)
    @Builder.Default
    private String titleFontStyle = "serif";

    @Size(max = 80)
    @Column(name = "sub_heading_font_style", nullable = false, length = 80)
    @Builder.Default
    private String subHeadingFontStyle = "serif";

    // Font sizes: SM | MD | LG | XL
    @Size(max = 20)
    @Column(name = "top_text_font_size", nullable = false, length = 20)
    @Builder.Default
    private String topTextFontSize = "MD";

    @Size(max = 20)
    @Column(name = "title_font_size", nullable = false, length = 20)
    @Builder.Default
    private String titleFontSize = "LG";

    @Size(max = 20)
    @Column(name = "sub_heading_font_size", nullable = false, length = 20)
    @Builder.Default
    private String subHeadingFontSize = "MD";

    // Font & Button colors (Hex strings like #FFFFFF)
    @Size(max = 30)
    @Column(name = "top_text_color", nullable = false, length = 30)
    @Builder.Default
    private String topTextColor = "#FFFFFF";

    @Size(max = 30)
    @Column(name = "title_color", nullable = false, length = 30)
    @Builder.Default
    private String titleColor = "#FFFFFF";

    @Size(max = 30)
    @Column(name = "sub_heading_color", nullable = false, length = 30)
    @Builder.Default
    private String subHeadingColor = "#F3F4F6";

    @Size(max = 30)
    @Column(name = "button_bg_color", nullable = false, length = 30)
    @Builder.Default
    private String buttonBgColor = "#111111";

    @Size(max = 30)
    @Column(name = "button_text_color", nullable = false, length = 30)
    @Builder.Default
    private String buttonTextColor = "#FFFFFF";

    @Column(name = "sort_order", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}