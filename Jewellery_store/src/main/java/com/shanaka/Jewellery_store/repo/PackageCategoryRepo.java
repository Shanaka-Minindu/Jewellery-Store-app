package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.ForUnder;
import com.shanaka.Jewellery_store.model.PackageCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PackageCategoryRepo extends JpaRepository<PackageCategory, Long> {
    List<PackageCategory> findByForUnderIn(List<ForUnder> forUnder);
}