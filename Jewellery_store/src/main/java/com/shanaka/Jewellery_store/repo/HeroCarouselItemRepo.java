package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.HeroCarouselItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HeroCarouselItemRepo extends JpaRepository<HeroCarouselItem, Long> {

    List<HeroCarouselItem> findAllByIsActiveTrueOrderBySortOrderAscIdAsc();

    List<HeroCarouselItem> findAllByOrderBySortOrderAscIdAsc();
}