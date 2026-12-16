package com.shanaka.Jewellery_store.service;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.*;
import com.shanaka.Jewellery_store.repo.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ProductService {

    @Autowired
    private ProductRepo productRepo;

    @Autowired
    private CategoryRepo categoryRepo;

    @Autowired
    private ColorRepo colorRepo;

    @Autowired
    private PackageCategoryRepo packageCategoryRepo;

    @Autowired
    private S3Service s3Service;

    @Transactional
    public Product createProduct(ProductReqDto dto) {
        Category category = categoryRepo.findById(dto.getCategoryId())
                .orElseThrow(() -> new EntityNotFoundException("Category not found with ID: " + dto.getCategoryId()));

        BigDecimal messagePrice = dto.getCustomMessagePrice() != null
                ? dto.getCustomMessagePrice()
                : BigDecimal.ZERO;

        int customImageCount = resolveAllowedCustomImageCount(
                dto.isAllowImageUpload(),
                dto.getAllowedCustomImageCount()
        );

        Product product = Product.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .videoUrl(dto.getVideoUrl())
                .productUnderFor(dto.getProductUnderFor())
                .isNewArrival(dto.isNewArrival())
                .hidePrice(dto.isHidePrice())
                .aboutPackaging(dto.getAboutPackaging())
                .isHidden(dto.isHidden())
                .frontMessageTitle(dto.getFrontMessageTitle())
                .allowFrontMessage(dto.isAllowFrontMessage())
                .backMessageTitle(dto.getBackMessageTitle())
                .allowedCustomImageCount(customImageCount)
                .allowBackMessage(dto.isAllowBackMessage())
                .allowAdditionalNotes(dto.isAllowAdditionalNotes())
                .additionalNotesTitle(dto.getAdditionalNotesTitle())
                .allowImageUpload(dto.isAllowImageUpload())
                .uploadImageTitle(dto.getUploadImageTitle())
                .customMessagePrice(messagePrice)
                .category(category)
                .build();

        if (dto.getPackageCategoryIds() != null && !dto.getPackageCategoryIds().isEmpty()) {
            List<PackageCategory> selectedPackages = packageCategoryRepo.findAllById(dto.getPackageCategoryIds());
            product.setPackageCategories(selectedPackages);
        }

        if (dto.getColors() != null) {
            for (ProductColorReqDto colorDto : dto.getColors()) {
                ProductColor masterColor = colorRepo.findById(colorDto.getColorId())
                        .orElseThrow(() -> new EntityNotFoundException("Color not found with ID: " + colorDto.getColorId()));

                ProductColorVariant colorVariant = ProductColorVariant.builder()
                        .color(masterColor)
                        .isPrimary(colorDto.isPrimary())
                        .product(product)
                        .build();

                if (colorDto.getImages() != null) {
                    for (ProductImageReqDto imgDto : colorDto.getImages()) {
                        ProductImage image = ProductImage.builder()
                                .imageUrl(imgDto.getImageUrl())
                                .isPrimary(imgDto.isPrimary())
                                .colorVariant(colorVariant)
                                .build();
                        colorVariant.addImage(image);
                    }
                }

                if (colorDto.getSizes() != null) {
                    for (ProductSizeVariantReqDto sizeDto : colorDto.getSizes()) {
                        ProductSizeVariant sizeVariant = ProductSizeVariant.builder()
                                .size(sizeDto.getSize())
                                .itemCode(sizeDto.getItemCode())
                                .quantity(sizeDto.getQuantity())
                                .sellingPrice(sizeDto.getSellingPrice())
                                .cost(sizeDto.getCost())
                                .discount(sizeDto.getDiscount())
                                .salePrice(sizeDto.getSalePrice())
                                .isPrimary(sizeDto.isPrimary())
                                .colorVariant(colorVariant)
                                .build();
                        colorVariant.addSizeVariant(sizeVariant);
                    }
                }

                product.addVariant(colorVariant);
            }
        }

        return productRepo.save(product);
    }

    @Transactional(readOnly = true)
    public String getPresignedUrl(String fileName, String fileType) {
        return s3Service.generatePresignedUploadUrl(fileName, fileType);
    }

    @Transactional(readOnly = true)
    public List<AllProductResDto> getAllProducts(AllProductsReqWithFiltersDto req, boolean includeHidden) {
        int page = (req.getPageNumber() != null && req.getPageNumber() >= 0) ? req.getPageNumber() : 0;
        int size = (req.getProductsPerPage() != null && req.getProductsPerPage() > 0) ? req.getProductsPerPage() : 12;

        Pageable pageable = PageRequest.of(page, size);

        Specification<Product> spec = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (!includeHidden) {
                predicates.add(criteriaBuilder.isFalse(root.get("isHidden")));
            }

            Join<Product, ProductColorVariant> colorJoin = null;
            Join<ProductColorVariant, ProductSizeVariant> sizeJoin = null;

            boolean needsSizeJoin =
                    (req.getSizes() != null && !req.getSizes().isEmpty()) ||
                            req.getLeastPrice() != null ||
                            req.getMaxPrice() != null ||
                            req.isSaleOrDiscountItem();

            boolean needsColorJoin =
                    (req.getColorIds() != null && !req.getColorIds().isEmpty()) || needsSizeJoin;

            if (needsColorJoin) {
                colorJoin = root.join("variants", JoinType.LEFT);
            }
            if (needsSizeJoin && colorJoin != null) {
                sizeJoin = colorJoin.join("sizeVariants", JoinType.LEFT);
            }

            if (req.getCategoryIds() != null && !req.getCategoryIds().isEmpty()) {
                predicates.add(root.get("category").get("id").in(req.getCategoryIds()));
            }

            if (req.getColorIds() != null && !req.getColorIds().isEmpty() && colorJoin != null) {
                predicates.add(colorJoin.get("color").get("id").in(req.getColorIds()));
            }

            if (req.getSizes() != null && !req.getSizes().isEmpty() && sizeJoin != null) {
                predicates.add(sizeJoin.get("size").in(req.getSizes()));
            }

            if (req.isNewArrival()) {
                predicates.add(criteriaBuilder.isTrue(root.get("isNewArrival")));
            }

            if (sizeJoin != null) {
                if (req.getLeastPrice() != null) {
                    predicates.add(criteriaBuilder.greaterThanOrEqualTo(sizeJoin.get("sellingPrice"), req.getLeastPrice()));
                }
                if (req.getMaxPrice() != null) {
                    predicates.add(criteriaBuilder.lessThanOrEqualTo(sizeJoin.get("sellingPrice"), req.getMaxPrice()));
                }
                if (req.isSaleOrDiscountItem()) {
                    Predicate hasDiscount = criteriaBuilder.greaterThan(sizeJoin.get("discount"), BigDecimal.ZERO);
                    Predicate hasSalePrice = criteriaBuilder.greaterThan(sizeJoin.get("salePrice"), BigDecimal.ZERO);
                    predicates.add(criteriaBuilder.or(hasDiscount, hasSalePrice));
                }
            }

            if (req.getSearchKeyWord() != null && !req.getSearchKeyWord().trim().isEmpty()) {
                String pattern = "%" + req.getSearchKeyWord().trim().toLowerCase() + "%";
                predicates.add(criteriaBuilder.like(criteriaBuilder.lower(root.get("title")), pattern));
            }

            if (query != null) {
                query.distinct(true);
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        List<Product> products = productRepo.findAll(spec, pageable).getContent();

        return products.stream()
                .map(this::mapToAllProductResDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public DetailedProductView getProductById(Long productId, boolean allowHidden) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with ID: " + productId));

        if (product.isHidden() && !allowHidden) {
            throw new EntityNotFoundException("Product not found with ID: " + productId);
        }

        return DetailedProductView.builder()
                .id(product.getId())
                .title(product.getTitle())
                .description(product.getDescription())
                .videoUrl(product.getVideoUrl())
                .productUnderFor(product.getProductUnderFor())
                .isNewArrival(product.isNewArrival())
                .aboutPackaging(product.getAboutPackaging())
                .hidePrice(product.isHidePrice())
                .isHidden(product.isHidden())
                .allowedCustomImageCount(product.getAllowedCustomImageCount())
                .frontMessageTitle(product.getFrontMessageTitle())
                .allowFrontMessage(product.isAllowFrontMessage())
                .backMessageTitle(product.getBackMessageTitle())
                .allowBackMessage(product.isAllowBackMessage())
                .additionalNotesTitle(product.getAdditionalNotesTitle())
                .allowAdditionalNotes(product.isAllowAdditionalNotes())
                .uploadImageTitle(product.getUploadImageTitle())
                .allowImageUpload(product.isAllowImageUpload())
                .customMessagePrice(product.getCustomMessagePrice())
                .category(product.getCategory())
                .packageCategories(product.getPackageCategories())
                .variants(product.getVariants())
                .build();
    }

    @Transactional
    public DetailedProductView updateProduct(Long productId, UpdateProductRequest request) {
        Product product = productRepo.findById(productId)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with ID: " + productId));

        if (request.getCategoryId() != null && !product.getCategory().getId().equals(request.getCategoryId())) {
            Category category = categoryRepo.findById(request.getCategoryId())
                    .orElseThrow(() -> new EntityNotFoundException("Category not found"));
            product.setCategory(category);
        }

        String oldVideoUrl = product.getVideoUrl();
        String newVideoUrl = request.getVideoUrl();
        String trimmedOldVideo = (oldVideoUrl != null && !oldVideoUrl.isBlank()) ? oldVideoUrl.trim() : null;
        String trimmedNewVideo = (newVideoUrl != null && !newVideoUrl.isBlank()) ? newVideoUrl.trim() : null;

        if (trimmedOldVideo != null && !Objects.equals(trimmedOldVideo, trimmedNewVideo)) {
            s3Service.deleteFileFromS3(trimmedOldVideo);
        }
        int updatedImageCount = resolveAllowedCustomImageCount(
                request.isAllowImageUpload(),
                request.getAllowedCustomImageCount()
        );
        product.setAllowImageUpload(request.isAllowImageUpload());
        product.setAllowedCustomImageCount(updatedImageCount);
        product.setTitle(request.getTitle());
        product.setDescription(request.getDescription());
        product.setVideoUrl(trimmedNewVideo);
        product.setProductUnderFor(request.getProductUnderFor());
        product.setNewArrival(request.isNewArrival());
        product.setHidePrice(request.isHidePrice());
        product.setHidden(request.isHidden());
        product.setAboutPackaging(request.getAboutPackaging());
        product.setFrontMessageTitle(request.getFrontMessageTitle());
        product.setAllowFrontMessage(request.isAllowFrontMessage());
        product.setBackMessageTitle(request.getBackMessageTitle());
        product.setAllowBackMessage(request.isAllowBackMessage());
        product.setUploadImageTitle(request.getUploadImageTitle());
        product.setAllowImageUpload(request.isAllowImageUpload());
        product.setAllowAdditionalNotes(request.isAllowAdditionalNotes());
        product.setAdditionalNotesTitle(request.getAdditionalNotesTitle());
        product.setCustomMessagePrice(
                request.getCustomMessagePrice() != null ? request.getCustomMessagePrice() : BigDecimal.ZERO
        );

        if (request.getPackageCategoryIds() != null) {
            List<PackageCategory> selectedPackages = request.getPackageCategoryIds().isEmpty()
                    ? new ArrayList<>()
                    : new ArrayList<>(packageCategoryRepo.findAllById(request.getPackageCategoryIds()));
            product.setPackageCategories(selectedPackages);
        }

        List<UpdateColorVariantDto> incomingColorDtos =
                request.getVariants() != null ? request.getVariants() : List.of();

        // 1. Delete removed S3 images across all color variants
        Set<String> oldImageUrls = product.getVariants().stream()
                .flatMap(v -> v.getImages().stream())
                .map(ProductImage::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .map(String::trim)
                .collect(Collectors.toSet());

        Set<String> incomingImageUrls = incomingColorDtos.stream()
                .flatMap(v -> v.getImages() != null ? v.getImages().stream() : java.util.stream.Stream.empty())
                .map(UpdateImageDto::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .map(String::trim)
                .collect(Collectors.toSet());

        for (String oldUrl : oldImageUrls) {
            if (!incomingImageUrls.contains(oldUrl)) {
                s3Service.deleteFileFromS3(oldUrl);
            }
        }

        // 2. Reconcile Color Variants
        List<Long> incomingColorVariantIds = incomingColorDtos.stream()
                .map(UpdateColorVariantDto::getId)
                .filter(Objects::nonNull)
                .toList();

        product.getVariants().removeIf(existing -> !incomingColorVariantIds.contains(existing.getId()));

        for (UpdateColorVariantDto cvDto : incomingColorDtos) {
            ProductColor color = colorRepo.findById(cvDto.getColorId())
                    .orElseThrow(() -> new EntityNotFoundException("Color not found with ID: " + cvDto.getColorId()));

            ProductColorVariant colorVariant;
            if (cvDto.getId() != null) {
                colorVariant = product.getVariants().stream()
                        .filter(v -> v.getId().equals(cvDto.getId()))
                        .findFirst()
                        .orElseThrow(() -> new EntityNotFoundException("Color variant not found with ID: " + cvDto.getId()));
                colorVariant.setColor(color);
                colorVariant.setPrimary(cvDto.isPrimary());
            } else {
                colorVariant = ProductColorVariant.builder()
                        .color(color)
                        .isPrimary(cvDto.isPrimary())
                        .product(product)
                        .build();
                product.getVariants().add(colorVariant);
            }

            // 3. Reconcile Color Variant Images
            List<UpdateImageDto> imgDtos = cvDto.getImages() != null ? cvDto.getImages() : List.of();
            List<Long> incomingImgIds = imgDtos.stream()
                    .map(UpdateImageDto::getId)
                    .filter(Objects::nonNull)
                    .toList();

            colorVariant.getImages().removeIf(img -> !incomingImgIds.contains(img.getId()));

            for (UpdateImageDto iDto : imgDtos) {
                if (iDto.getId() != null) {
                    ProductImage img = colorVariant.getImages().stream()
                            .filter(i -> i.getId().equals(iDto.getId()))
                            .findFirst()
                            .orElseThrow(() -> new EntityNotFoundException("Image not found with ID: " + iDto.getId()));
                    img.setImageUrl(iDto.getImageUrl());
                    img.setPrimary(iDto.isPrimary());
                } else {
                    ProductImage newImg = ProductImage.builder()
                            .imageUrl(iDto.getImageUrl())
                            .isPrimary(iDto.isPrimary())
                            .colorVariant(colorVariant)
                            .build();
                    colorVariant.getImages().add(newImg);
                }
            }

            // 4. Reconcile Size Variants under this Color Variant
            List<UpdateSizeVariantDto> sizeDtos = cvDto.getSizes() != null ? cvDto.getSizes() : List.of();
            List<Long> incomingSizeIds = sizeDtos.stream()
                    .map(UpdateSizeVariantDto::getId)
                    .filter(Objects::nonNull)
                    .toList();

            colorVariant.getSizeVariants().removeIf(sv -> !incomingSizeIds.contains(sv.getId()));

            for (UpdateSizeVariantDto sDto : sizeDtos) {
                if (sDto.getId() != null) {
                    ProductSizeVariant sv = colorVariant.getSizeVariants().stream()
                            .filter(s -> s.getId().equals(sDto.getId()))
                            .findFirst()
                            .orElseThrow(() -> new EntityNotFoundException("Size variant not found with ID: " + sDto.getId()));
                    sv.setSize(sDto.getSize());
                    sv.setItemCode(sDto.getItemCode());
                    sv.setQuantity(sDto.getQuantity());
                    sv.setSellingPrice(sDto.getSellingPrice());
                    sv.setCost(sDto.getCost());
                    sv.setDiscount(sDto.getDiscount());
                    sv.setSalePrice(sDto.getSalePrice());
                    sv.setPrimary(sDto.isPrimary());
                } else {
                    ProductSizeVariant newSize = ProductSizeVariant.builder()
                            .size(sDto.getSize())
                            .itemCode(sDto.getItemCode())
                            .quantity(sDto.getQuantity())
                            .sellingPrice(sDto.getSellingPrice())
                            .cost(sDto.getCost())
                            .discount(sDto.getDiscount())
                            .salePrice(sDto.getSalePrice())
                            .isPrimary(sDto.isPrimary())
                            .colorVariant(colorVariant)
                            .build();
                    colorVariant.getSizeVariants().add(newSize);
                }
            }
        }

        Product updatedProduct = productRepo.save(product);
        return getProductById(updatedProduct.getId(), true);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepo.findById(id).orElse(null);
        if (product == null) {
            return;
        }

        if (product.getVideoUrl() != null && !product.getVideoUrl().isBlank()) {
            s3Service.deleteFileFromS3(product.getVideoUrl().trim());
        }

        Set<String> imageUrls = product.getVariants().stream()
                .filter(v -> v.getImages() != null)
                .flatMap(v -> v.getImages().stream())
                .map(ProductImage::getImageUrl)
                .filter(url -> url != null && !url.isBlank())
                .map(String::trim)
                .collect(Collectors.toSet());

        for (String imageUrl : imageUrls) {
            s3Service.deleteFileFromS3(imageUrl);
        }

        productRepo.delete(product);
    }

    @Transactional(readOnly = true)
    public List<AllProductResDto> getRandom10Products(ForUnder forUnder, Long categoryId, Long excludeProductId) {
        if (forUnder == null) {
            throw new IllegalArgumentException("Gender is required");
        }

        List<Product> products = (categoryId != null)
                ? productRepo.findRandom10ByGenderAndCategoryId(forUnder.name(), categoryId, excludeProductId)
                : productRepo.findRandom10ByGender(forUnder.name(), excludeProductId);

        return products.stream()
                .map(this::mapToAllProductResDto)
                .collect(Collectors.toList());
    }

    private AllProductResDto mapToAllProductResDto(Product product) {
        AllProductImageDto primaryImgDto = null;
        AllProductImageDto secondaryImgDto = null;

        ProductColorVariant displayColorVariant = product.getVariants().stream()
                .filter(ProductColorVariant::isPrimary)
                .findFirst()
                .orElse(product.getVariants().isEmpty() ? null : product.getVariants().get(0));

        if (displayColorVariant != null && displayColorVariant.getImages() != null && !displayColorVariant.getImages().isEmpty()) {
            ProductImage primaryImage = displayColorVariant.getImages().stream()
                    .filter(ProductImage::isPrimary)
                    .findFirst()
                    .orElse(displayColorVariant.getImages().get(0));

            primaryImgDto = AllProductImageDto.builder()
                    .id(primaryImage.getId())
                    .imageUrl(primaryImage.getImageUrl())
                    .is_Primary(primaryImage.isPrimary())
                    .build();

            ProductImage secondaryImage = displayColorVariant.getImages().stream()
                    .filter(img -> !Objects.equals(img.getId(), primaryImage.getId()))
                    .findFirst()
                    .orElse(null);

            if (secondaryImage != null) {
                secondaryImgDto = AllProductImageDto.builder()
                        .id(secondaryImage.getId())
                        .imageUrl(secondaryImage.getImageUrl())
                        .is_Primary(secondaryImage.isPrimary())
                        .build();
            }
        }

        List<AllProVariants> colorVariantDtos = product.getVariants().stream().map(cv -> {
            ProductColor color = cv.getColor();
            List<AllProSizeVariantDto> sizeDtos = cv.getSizeVariants().stream()
                    .map(sv -> AllProSizeVariantDto.builder()
                            .id(sv.getId())
                            .size(sv.getSize())
                            .itemCode(sv.getItemCode())
                            .quantity(sv.getQuantity())
                            .sellingPrice(sv.getSellingPrice())
                            .discount(sv.getDiscount())
                            .salePrice(sv.getSalePrice())
                            .primary(sv.isPrimary())
                            .build())
                    .collect(Collectors.toList());

            return AllProVariants.builder()
                    .id(cv.getId())
                    .colorId(color != null ? color.getId() : null)
                    .colorName(color != null ? color.getColorName() : null)
                    .colorCode(color != null ? color.getColorCode() : null)
                    .primary(cv.isPrimary())
                    .sizes(sizeDtos)
                    .build();
        }).collect(Collectors.toList());

        return AllProductResDto.builder()
                .id(product.getId())
                .title(product.getTitle())
                .newArrival(product.isNewArrival())
                .hidePrice(product.isHidePrice())
                .hidden(product.isHidden())
                .primaryImg(primaryImgDto)
                .secondaryImg(secondaryImgDto)
                .allProVariants(colorVariantDtos)
                .build();
    }

    private int resolveAllowedCustomImageCount(boolean allowImageUpload, Integer requestedCount) {
        if (!allowImageUpload) {
            return 0;
        }
        if (requestedCount == null || requestedCount <= 0) {
            return 1;
        }
        return requestedCount;
    }

    @Transactional(readOnly = true)
    public List<ProductSearchItemDto> searchProductsByTitle(String query) {
        String trimmed = query != null ? query.trim() : "";
        if (trimmed.isEmpty()) {
            return List.of();
        }

        return productRepo.searchProductsByTitleOnly(trimmed).stream()
                .filter(p -> !p.isHidden() && p.getTitle() != null)
                .limit(12)
                .map(this::toSearchItemDto)
                .toList();
    }
    private ProductSearchItemDto toSearchItemDto(Product product) {
        String imageUrl = null;
        BigDecimal minPrice = BigDecimal.ZERO;

        if (product.getVariants() != null) {
            for (ProductColorVariant cv : product.getVariants()) {
                if (imageUrl == null && cv.getImages() != null && !cv.getImages().isEmpty()) {
                    imageUrl = cv.getImages().stream()
                            .filter(ProductImage::isPrimary)
                            .map(ProductImage::getImageUrl)
                            .findFirst()
                            .orElse(cv.getImages().get(0).getImageUrl());
                }

                if (cv.getSizeVariants() != null) {
                    for (ProductSizeVariant sv : cv.getSizeVariants()) {
                        BigDecimal effective = sv.getSellingPrice();
                        if (effective != null && (minPrice.compareTo(BigDecimal.ZERO) == 0 || effective.compareTo(minPrice) < 0)) {
                            minPrice = effective;
                        }
                    }
                }
            }
        }

        return ProductSearchItemDto.builder()
                .id(product.getId())
                .title(product.getTitle())
                .productFor(product.getProductUnderFor() != null ? product.getProductUnderFor().name() : "UNISEX")
                .imageUrl(imageUrl)
                .price(minPrice)
                .hidePrice(product.isHidePrice())
                .build();
    }
}