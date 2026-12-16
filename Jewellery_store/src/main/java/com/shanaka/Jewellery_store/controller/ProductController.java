package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.*;
import com.shanaka.Jewellery_store.model.Gender;
import com.shanaka.Jewellery_store.model.Product;
import com.shanaka.Jewellery_store.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class ProductController {

    @Autowired
    private ProductService productService;

    @PostMapping("/admin/product")
    public ResponseEntity<BasicResDto> addProduct(@Valid @RequestBody ProductReqDto productReqDto) {
        Product savedProduct = productService.createProduct(productReqDto);

        BasicResDto response = BasicResDto.builder()
                .id(savedProduct.getId())
                .message("Product created successfully with all color variants and images!")
                .build();

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/admin/product/presigned-url")
    public ResponseEntity<PresignedUrlResDto> getPresignedUrl(
            @RequestParam String fileName,
            @RequestParam String fileType) {

        String url = productService.getPresignedUrl(fileName, fileType);

        PresignedUrlResDto response = PresignedUrlResDto.builder()
                .uploadUrl(url)
                .build();

        return ResponseEntity.ok(response);
    }

    @PostMapping("/admin/products")
    //@PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AllProductResDto>> getAllProductsForAdmin(
            @RequestBody AllProductsReqWithFiltersDto allProductsReqWithFilters) {
        return new ResponseEntity<>(productService.getAllProducts(allProductsReqWithFilters, true), HttpStatus.OK);
    }

    @PostMapping("/products")
    public ResponseEntity<List<AllProductResDto>> getAllProducts(
            @RequestBody AllProductsReqWithFiltersDto allProductsReqWithFilters) {
        return new ResponseEntity<>(productService.getAllProducts(allProductsReqWithFilters, false), HttpStatus.OK);
    }

    @GetMapping("/admin/products/{productId}")
   // @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DetailedProductView> getProductByIdForAdmin(@PathVariable Integer productId) {
        System.out.println(productService.getProductById(Long.valueOf(productId), true));
        return new ResponseEntity<>(productService.getProductById(Long.valueOf(productId), true), HttpStatus.OK);
    }

    @GetMapping("/products/{productId}")
    public ResponseEntity<DetailedProductView> getProductById(@PathVariable Integer productId) {
        return new ResponseEntity<>(productService.getProductById(Long.valueOf(productId), false), HttpStatus.OK);
    }

    @PutMapping("/admin/products/{productId}")
    public ResponseEntity<DetailedProductView> updateProduct(
            @PathVariable Long productId,
            @RequestBody @Valid UpdateProductRequest request) {
        DetailedProductView updated = productService.updateProduct(productId, request);
        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    @DeleteMapping("/admin/products/{productId}")
    public ResponseEntity<Void> productDelete(@PathVariable Integer productId){
        System.out.println(productId);
        productService.deleteProduct(Long.valueOf(productId));
        return new ResponseEntity<>(HttpStatus.OK);
    }

    @GetMapping("/products/random")
    public ResponseEntity<List<AllProductResDto>> getRandom10Products(
            @RequestParam Gender gender,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long excludeProductId) {
        return ResponseEntity.ok(productService.getRandom10Products(gender, categoryId, excludeProductId));
    }

    @GetMapping("/products/search")
    public ResponseEntity<List<ProductSearchItemDto>> searchProductsByTitle(
            @RequestParam(name = "q", defaultValue = "") String query
    ) {
        return ResponseEntity.ok(productService.searchProductsByTitle(query));
    }
}