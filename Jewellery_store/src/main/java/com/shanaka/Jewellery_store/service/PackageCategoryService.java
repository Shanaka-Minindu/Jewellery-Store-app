package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.PackageCategoryReqDto;
import com.shanaka.Jewellery_store.dto.PackageCategoryResDto;
import com.shanaka.Jewellery_store.dto.PackageOptionDto;
import com.shanaka.Jewellery_store.model.ForUnder;
import com.shanaka.Jewellery_store.model.PackageCategory;
import com.shanaka.Jewellery_store.model.PackageOption;
import com.shanaka.Jewellery_store.repo.PackageCategoryRepo;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PackageCategoryService {

    private final PackageCategoryRepo packageCategoryRepo;
    private final S3Service s3Service;

    @Transactional(readOnly = true)
    public List<PackageCategoryResDto> getAllCategories(ForUnder forUnderFilter) {
        List<PackageCategory> categories;
        if (forUnderFilter != null) {
            List<ForUnder> allowedGenders = (forUnderFilter == ForUnder.UNISEX)
                    ? List.of(ForUnder.UNISEX)
                    : List.of(forUnderFilter, ForUnder.UNISEX);
            categories = packageCategoryRepo.findByForUnderIn(allowedGenders);
        } else {
            categories = packageCategoryRepo.findAll();
        }
        return categories.stream().map(this::toResDto).toList();
    }

    @Transactional
    public PackageCategoryResDto createCategory(PackageCategoryReqDto req) {
        if (req.getTitle() == null || req.getTitle().isBlank()) {
            throw new IllegalArgumentException("Category title is required");
        }
        if (req.getForUnder() == null) {
            throw new IllegalArgumentException("Gender is required");
        }

        PackageCategory category = PackageCategory.builder()
                .title(req.getTitle().trim())
                .forUnder(req.getForUnder())
                .build();

        if (req.getOptions() != null) {
            for (PackageOptionDto optDto : req.getOptions()) {
                PackageOption option = PackageOption.builder()
                        .name(optDto.getName().trim())
                        .imageUrl(optDto.getImageUrl())
                        .price(optDto.getPrice() != null ? optDto.getPrice() : BigDecimal.ZERO)
                        .build();
                category.addOption(option);
            }
        }

        PackageCategory saved = packageCategoryRepo.save(category);
        return toResDto(saved);
    }

    @Transactional
    public PackageCategoryResDto updateCategory(Long id, PackageCategoryReqDto req) {
        PackageCategory category = packageCategoryRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Package category not found with ID: " + id));

        Set<String> oldUrls = category.getOptions().stream()
                .map(PackageOption::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .collect(Collectors.toSet());

        List<PackageOptionDto> incomingDtos = req.getOptions() != null ? req.getOptions() : List.of();

        Set<String> incomingUrls = incomingDtos.stream()
                .map(PackageOptionDto::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .collect(Collectors.toSet());

        for (String oldUrl : oldUrls) {
            if (!incomingUrls.contains(oldUrl)) {
                s3Service.deleteFileFromS3(oldUrl);
            }
        }

        category.setTitle(req.getTitle().trim());
        category.setForUnder(req.getForUnder());

        List<Long> incomingIds = incomingDtos.stream()
                .map(PackageOptionDto::getId)
                .filter(Objects::nonNull)
                .toList();

        category.getOptions().removeIf(existing -> existing.getId() != null && !incomingIds.contains(existing.getId()));

        for (PackageOptionDto dto : incomingDtos) {
            if (dto.getId() != null) {
                PackageOption existing = category.getOptions().stream()
                        .filter(o -> o.getId().equals(dto.getId()))
                        .findFirst()
                        .orElseThrow(() -> new EntityNotFoundException("Package option not found: " + dto.getId()));
                existing.setName(dto.getName().trim());
                existing.setImageUrl(dto.getImageUrl());
                existing.setPrice(dto.getPrice() != null ? dto.getPrice() : BigDecimal.ZERO);
            } else {
                PackageOption created = PackageOption.builder()
                        .name(dto.getName().trim())
                        .imageUrl(dto.getImageUrl())
                        .price(dto.getPrice() != null ? dto.getPrice() : BigDecimal.ZERO)
                        .build();
                category.addOption(created);
            }
        }

        PackageCategory updated = packageCategoryRepo.save(category);
        return toResDto(updated);
    }

    @Transactional
    public void deleteCategory(Long id) {
        PackageCategory category = packageCategoryRepo.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Package category not found with ID: " + id));

        for (PackageOption opt : category.getOptions()) {
            if (opt.getImageUrl() != null && !opt.getImageUrl().isBlank()) {
                s3Service.deleteFileFromS3(opt.getImageUrl());
            }
        }

        packageCategoryRepo.delete(category);
    }

    private PackageCategoryResDto toResDto(PackageCategory entity) {
        List<PackageOptionDto> optionDtos = entity.getOptions().stream()
                .map(opt -> PackageOptionDto.builder()
                        .id(opt.getId())
                        .name(opt.getName())
                        .imageUrl(opt.getImageUrl())
                        .price(opt.getPrice())
                        .build())
                .toList();

        return PackageCategoryResDto.builder()
                .id(entity.getId())
                .title(entity.getTitle())
                .forUnder(entity.getForUnder())
                .productCount(0)
                .options(optionDtos)
                .build();
    }
}