package com.shanaka.Jewellery_store.repo;

import com.shanaka.Jewellery_store.model.HeroCarouselItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HeroCarouselItemRepo extends JpaRepository<HeroCarouselItem, Long> {

    List<HeroCarouselItem> findAllByIsActiveTrueOrderBySortOrderAscIdAsc();

    List<HeroCarouselItem> findAllByOrderBySortOrderAscIdAsc();

    // A slide's address can also be typed in, so the same file may belong to another slide, product or package
    @Query("""
            select (select count(c) from HeroCarouselItem c where c.mediaUrl = :url)
                 + (select count(i) from ProductImage i where i.imageUrl = :url)
                 + (select count(p) from Product p where p.videoUrl = :url)
                 + (select count(o) from PackageOption o where o.imageUrl = :url)
            """)
    long countUsesOfFile(@Param("url") String url);
}