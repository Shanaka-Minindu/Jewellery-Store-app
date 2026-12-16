package com.shanaka.Jewellery_store.controller;

import com.shanaka.Jewellery_store.dto.CarouselItemResDto;
import com.shanaka.Jewellery_store.service.HeroCarouselService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/carousel")
@RequiredArgsConstructor
public class CarouselController {

    private final HeroCarouselService heroCarouselService;

    @GetMapping
    public ResponseEntity<List<CarouselItemResDto>> getActiveCarouselItems() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(60, TimeUnit.SECONDS).cachePublic())
                .body(heroCarouselService.getActiveCarouselItems());
    }
}