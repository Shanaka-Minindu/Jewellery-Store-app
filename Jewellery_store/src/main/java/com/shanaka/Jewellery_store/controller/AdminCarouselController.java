package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.CarouselItemReqDto;
import com.shanaka.Jewellery_store.dto.CarouselItemResDto;
import com.shanaka.Jewellery_store.service.HeroCarouselService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/carousel")
@RequiredArgsConstructor
public class AdminCarouselController {

    private final HeroCarouselService heroCarouselService;

    @GetMapping
    public ResponseEntity<List<CarouselItemResDto>> getAllItems() {
        return ResponseEntity.ok(heroCarouselService.getAllCarouselItemsForAdmin());
    }

    @PostMapping
    public ResponseEntity<CarouselItemResDto> createItem(@Valid @RequestBody CarouselItemReqDto req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(heroCarouselService.createCarouselItem(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CarouselItemResDto> updateItem(
            @PathVariable Long id,
            @Valid @RequestBody CarouselItemReqDto req
    ) {
        return ResponseEntity.ok(heroCarouselService.updateCarouselItem(id, req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        heroCarouselService.deleteCarouselItem(id);
        return ResponseEntity.noContent().build();
    }
}