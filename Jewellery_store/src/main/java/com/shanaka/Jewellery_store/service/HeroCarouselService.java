package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.CarouselItemReqDto;
import com.shanaka.Jewellery_store.dto.CarouselItemResDto;
import com.shanaka.Jewellery_store.model.CarouselMediaType;
import com.shanaka.Jewellery_store.model.CarouselTextAlign;
import com.shanaka.Jewellery_store.model.HeroCarouselItem;
import com.shanaka.Jewellery_store.repo.HeroCarouselItemRepo;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class HeroCarouselService {

    private final HeroCarouselItemRepo repo;
    private final S3Service s3Service;

    @Transactional(readOnly = true)
    public List<CarouselItemResDto> getActiveCarouselItems() {
        return repo.findAllByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CarouselItemResDto> getAllCarouselItemsForAdmin() {
        return repo.findAllByOrderBySortOrderAscIdAsc()
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public CarouselItemResDto createCarouselItem(CarouselItemReqDto req) {
        HeroCarouselItem entity = HeroCarouselItem.builder()
                .topText(cleanOptional(req.getTopText()))
                .mainTitle(req.getMainTitle().trim())
                .subHeading(cleanOptional(req.getSubHeading()))
                .buttonText(cleanOptional(req.getButtonText()))
                .redirectPath(normalizeRedirectPath(req.getRedirectPath()))
                .mediaType(req.getMediaType() != null ? req.getMediaType() : CarouselMediaType.IMAGE)
                .mediaUrl(req.getMediaUrl().trim())
                .textAlign(req.getTextAlign() != null ? req.getTextAlign() : CarouselTextAlign.LEFT)
                .topTextFontStyle(cleanOrDefault(req.getTopTextFontStyle(), "sans"))
                .titleFontStyle(cleanOrDefault(req.getTitleFontStyle(), "serif"))
                .subHeadingFontStyle(cleanOrDefault(req.getSubHeadingFontStyle(), "serif"))
                .topTextFontSize(cleanOrDefault(req.getTopTextFontSize(), "MD"))
                .titleFontSize(cleanOrDefault(req.getTitleFontSize(), "LG"))
                .subHeadingFontSize(cleanOrDefault(req.getSubHeadingFontSize(), "MD"))
                .topTextColor(cleanOrDefault(req.getTopTextColor(), "#FFFFFF"))
                .titleColor(cleanOrDefault(req.getTitleColor(), "#FFFFFF"))
                .subHeadingColor(cleanOrDefault(req.getSubHeadingColor(), "#F3F4F6"))
                .buttonBgColor(cleanOrDefault(req.getButtonBgColor(), "#111111"))
                .buttonTextColor(cleanOrDefault(req.getButtonTextColor(), "#FFFFFF"))
                .sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
                .isActive(req.getIsActive() != null ? req.getIsActive() : true)
                .build();

        return toDto(repo.save(entity));
    }

    @Transactional
    public CarouselItemResDto updateCarouselItem(Long id, CarouselItemReqDto req) {
        HeroCarouselItem entity = repo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Carousel item not found with id: " + id));

        entity.setTopText(cleanOptional(req.getTopText()));
        entity.setMainTitle(req.getMainTitle().trim());
        entity.setSubHeading(cleanOptional(req.getSubHeading()));
        entity.setButtonText(cleanOptional(req.getButtonText()));
        entity.setRedirectPath(normalizeRedirectPath(req.getRedirectPath()));

        if (req.getMediaType() != null) {
            entity.setMediaType(req.getMediaType());
        }
        String oldMediaUrl = entity.getMediaUrl();
        entity.setMediaUrl(req.getMediaUrl().trim());

        if (req.getTextAlign() != null) {
            entity.setTextAlign(req.getTextAlign());
        }
        entity.setTopTextFontStyle(cleanOrDefault(req.getTopTextFontStyle(), entity.getTopTextFontStyle()));
        entity.setTitleFontStyle(cleanOrDefault(req.getTitleFontStyle(), entity.getTitleFontStyle()));
        entity.setSubHeadingFontStyle(cleanOrDefault(req.getSubHeadingFontStyle(), entity.getSubHeadingFontStyle()));
        entity.setTopTextFontSize(cleanOrDefault(req.getTopTextFontSize(), entity.getTopTextFontSize()));
        entity.setTitleFontSize(cleanOrDefault(req.getTitleFontSize(), entity.getTitleFontSize()));
        entity.setSubHeadingFontSize(cleanOrDefault(req.getSubHeadingFontSize(), entity.getSubHeadingFontSize()));
        entity.setTopTextColor(cleanOrDefault(req.getTopTextColor(), entity.getTopTextColor()));
        entity.setTitleColor(cleanOrDefault(req.getTitleColor(), entity.getTitleColor()));
        entity.setSubHeadingColor(cleanOrDefault(req.getSubHeadingColor(), entity.getSubHeadingColor()));
        entity.setButtonBgColor(cleanOrDefault(req.getButtonBgColor(), entity.getButtonBgColor()));
        entity.setButtonTextColor(cleanOrDefault(req.getButtonTextColor(), entity.getButtonTextColor()));

        if (req.getSortOrder() != null) {
            entity.setSortOrder(req.getSortOrder());
        }
        if (req.getIsActive() != null) {
            entity.setActive(req.getIsActive());
        }

        CarouselItemResDto updated = toDto(repo.saveAndFlush(entity));
        if (!oldMediaUrl.equals(entity.getMediaUrl())) {
            deleteFileIfUnused(oldMediaUrl);
        }
        return updated;
    }

    @Transactional
    public void deleteCarouselItem(Long id) {
        HeroCarouselItem entity = repo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Carousel item not found with id: " + id));
        repo.delete(entity);
        repo.flush();
        deleteFileIfUnused(entity.getMediaUrl());
    }

    private void deleteFileIfUnused(String mediaUrl) {
        if (repo.countUsesOfFile(mediaUrl) == 0) {
            s3Service.deleteFileAfterCommit(mediaUrl);
        }
    }

    private String cleanOptional(String val) {
        if (val == null) return null;
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String cleanOrDefault(String val, String fallback) {
        String cleaned = cleanOptional(val);
        return cleaned != null ? cleaned : fallback;
    }

    private String normalizeRedirectPath(String path) {
        String cleaned = cleanOptional(path);
        if (cleaned == null) return null;
        if (cleaned.startsWith("http://") || cleaned.startsWith("https://") || cleaned.startsWith("/")) {
            return cleaned;
        }
        return "/" + cleaned;
    }

    private CarouselItemResDto toDto(HeroCarouselItem item) {
        return CarouselItemResDto.builder()
                .id(item.getId())
                .topText(item.getTopText())
                .mainTitle(item.getMainTitle())
                .subHeading(item.getSubHeading())
                .buttonText(item.getButtonText())
                .redirectPath(item.getRedirectPath())
                .mediaType(item.getMediaType())
                .mediaUrl(item.getMediaUrl())
                .textAlign(item.getTextAlign())
                .topTextFontStyle(item.getTopTextFontStyle())
                .titleFontStyle(item.getTitleFontStyle())
                .subHeadingFontStyle(item.getSubHeadingFontStyle())
                .topTextFontSize(item.getTopTextFontSize())
                .titleFontSize(item.getTitleFontSize())
                .subHeadingFontSize(item.getSubHeadingFontSize())
                .topTextColor(item.getTopTextColor())
                .titleColor(item.getTitleColor())
                .subHeadingColor(item.getSubHeadingColor())
                .buttonBgColor(item.getButtonBgColor())
                .buttonTextColor(item.getButtonTextColor())
                .sortOrder(item.getSortOrder())
                .isActive(item.isActive())
                .createdAt(item.getCreatedAt())
                .updatedAt(item.getUpdatedAt())
                .build();
    }
}