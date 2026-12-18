package com.findora.service;

import com.findora.model.*;
import com.findora.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ClaimService {

    private final ClaimRepository claimRepo;
    private final ItemRepository itemRepo;
    private final UserRepository userRepo;
    private final NotificationRepository notifRepo;

    public ClaimService(
            ClaimRepository claimRepo,
            ItemRepository itemRepo,
            UserRepository userRepo,
            NotificationRepository notifRepo) {
        this.claimRepo = claimRepo;
        this.itemRepo = itemRepo;
        this.userRepo = userRepo;
        this.notifRepo = notifRepo;
    }

    public List<Claim> getAllClaims() {
        return claimRepo.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Map<String, Object> submitClaim(Map<String, String> payload) {
        String itemId = payload.get("itemId");
        Item item = itemRepo.findById(itemId).orElse(null);
        if (item == null) return Map.of("ok", false, "error", "Item not found.");

        String claimantId = payload.getOrDefault("claimantId", "usr-1");
        User claimant = userRepo.findById(claimantId).orElse(null);

        Claim claim = new Claim();
        claim.setId("CLM-" + (501 + claimRepo.count()));
        claim.setItemId(itemId);
        claim.setClaimantId(claimant != null ? claimant.getId() : claimantId);
        claim.setClaimantName(claimant != null ? claimant.getName() : "Community Claimant");
        claim.setProofSummary(payload.getOrDefault("proofSummary", "").trim());
        claim.setContactInfo(payload.getOrDefault("contactInfo", "").trim());
        claim.setStatus("Claim Pending");
        claim.setCreatedAt(LocalDateTime.now());

        Claim saved = claimRepo.save(claim);
        item.setStatus("Claim Pending");
        itemRepo.save(item);

        Notification n = new Notification();
        n.setId("NTF-" + String.valueOf(System.currentTimeMillis()).substring(7));
        n.setUserId(item.getReporterId());
        n.setTitle("New Ownership Claim Submitted");
        n.setMessage("Claim " + saved.getId() + " was filed for " + item.getId() + " (\"" + item.getTitle() + "\").");
        n.setType("claim");
        notifRepo.save(n);

        return Map.of("ok", true, "claim", saved);
    }

    @Transactional
    public Claim reviewClaim(String claimId, Map<String, Object> payload) {
        Claim claim = claimRepo.findById(claimId).orElseThrow();

        if (payload.containsKey("status") && payload.get("status") != null) {
            claim.setStatus(String.valueOf(payload.get("status")));
        }
        if (payload.containsKey("escalated") && payload.get("escalated") instanceof Boolean b) {
            claim.setEscalated(b);
        }
        if (payload.containsKey("moderatorNote") && payload.get("moderatorNote") != null) {
            claim.setModeratorNote(String.valueOf(payload.get("moderatorNote")));
        }
        if (payload.containsKey("adminDecisionNote") && payload.get("adminDecisionNote") != null) {
            claim.setAdminDecisionNote(String.valueOf(payload.get("adminDecisionNote")));
        }

        boolean markReturned = Boolean.TRUE.equals(payload.get("markReturned"));
        Item item = itemRepo.findById(claim.getItemId()).orElse(null);
        if (item != null) {
            if (markReturned) {
                item.setStatus("Returned");
                claim.setStatus("Returned");
            } else if ("Verified".equalsIgnoreCase(claim.getStatus())) {
                item.setStatus("Verified");
            } else if ("Rejected".equalsIgnoreCase(claim.getStatus())) {
                item.setStatus("Reported");
            }
            itemRepo.save(item);
        }

        Claim saved = claimRepo.save(claim);

        Notification n = new Notification();
        n.setId("NTF-" + String.valueOf(System.currentTimeMillis()).substring(7));
        n.setUserId(claim.getClaimantId());
        n.setTitle("Claim " + saved.getId() + ": " + saved.getStatus());
        n.setMessage(!saved.getAdminDecisionNote().isBlank() ? saved.getAdminDecisionNote() : "Status updated for " + saved.getItemId());
        n.setType("Verified".equalsIgnoreCase(saved.getStatus()) || "Returned".equalsIgnoreCase(saved.getStatus()) ? "verified" : "info");
        notifRepo.save(n);

        return saved;
    }
}
