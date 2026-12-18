package com.findora.repository;

import com.findora.model.ItemImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface ItemImageRepository extends JpaRepository<ItemImage, Long> {
    Optional<ItemImage> findFirstByItemIdAndIsPrimaryTrue(String itemId);
}
