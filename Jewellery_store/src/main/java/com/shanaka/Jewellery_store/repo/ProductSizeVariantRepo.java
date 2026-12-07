package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.ProductSizeVariant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ProductSizeVariantRepo extends JpaRepository<ProductSizeVariant, Long> {
    Optional<ProductSizeVariant> findByItemCodeIgnoreCase(String itemCode);
}