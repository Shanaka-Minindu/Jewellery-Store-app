package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.PackageCategoryReqDto;
import com.shanaka.Jewellery_store.dto.PackageCategoryResDto;
import com.shanaka.Jewellery_store.model.ForUnder;
import com.shanaka.Jewellery_store.service.PackageCategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PackageCategoryController {

    private final PackageCategoryService packageCategoryService;

    @GetMapping("/package-categories")
    public ResponseEntity<List<PackageCategoryResDto>> getAll(
            @RequestParam(required = false) ForUnder forUnder
    ) {
        return ResponseEntity.ok(packageCategoryService.getAllCategories(forUnder));
    }

    @PostMapping("/admin/package-categories")
    public ResponseEntity<PackageCategoryResDto> create(@RequestBody PackageCategoryReqDto request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(packageCategoryService.createCategory(request));
    }

    @PutMapping("/admin/package-categories/{id}")
    public ResponseEntity<PackageCategoryResDto> update(
            @PathVariable Long id,
            @RequestBody PackageCategoryReqDto request
    ) {
        return ResponseEntity.ok(packageCategoryService.updateCategory(id, request));
    }

    @DeleteMapping("/admin/package-categories/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        packageCategoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}