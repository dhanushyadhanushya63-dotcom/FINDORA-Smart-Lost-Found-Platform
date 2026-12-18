package com.findora.controller;

import com.findora.model.Claim;
import com.findora.service.ClaimService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/claims")
public class ClaimController {

    private final ClaimService claimService;

    public ClaimController(ClaimService claimService) {
        this.claimService = claimService;
    }

    @GetMapping
    public List<Claim> getAllClaims() {
        return claimService.getAllClaims();
    }

    @PostMapping
    public Map<String, Object> submitClaim(@RequestBody Map<String, String> payload) {
        return claimService.submitClaim(payload);
    }

    @PatchMapping("/{id}/review")
    public Claim reviewClaim(@PathVariable String id, @RequestBody Map<String, Object> payload) {
        return claimService.reviewClaim(id, payload);
    }
}
