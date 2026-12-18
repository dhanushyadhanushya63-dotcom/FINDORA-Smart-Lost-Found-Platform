package com.findora.repository;

import com.findora.model.Claim;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, String> {
    List<Claim> findAllByOrderByCreatedAtDesc();
}
