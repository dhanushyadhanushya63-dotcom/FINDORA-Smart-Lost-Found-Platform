package com.findora.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "claims")
public class Claim {

    @Id
    @Column(length = 32)
    private String id;

    @Column(name = "item_id", nullable = false, length = 32)
    private String itemId;

    @Column(name = "claimant_id", nullable = false, length = 32)
    private String claimantId;

    @Column(name = "claimant_name", nullable = false, length = 120)
    private String claimantName;

    @Column(name = "proof_summary", nullable = false, columnDefinition = "TEXT")
    private String proofSummary;

    @Column(name = "contact_info", nullable = false, length = 160)
    private String contactInfo;

    @Column(nullable = false, length = 40)
    private String status = "Claim Pending";

    @Column(nullable = false)
    private boolean escalated = false;

    @Column(name = "moderator_note", columnDefinition = "TEXT")
    private String moderatorNote = "";

    @Column(name = "admin_decision_note", columnDefinition = "TEXT")
    private String adminDecisionNote = "";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    public Claim() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getItemId() { return itemId; }
    public void setItemId(String itemId) { this.itemId = itemId; }

    public String getClaimantId() { return claimantId; }
    public void setClaimantId(String claimantId) { this.claimantId = claimantId; }

    public String getClaimantName() { return claimantName; }
    public void setClaimantName(String claimantName) { this.claimantName = claimantName; }

    public String getProofSummary() { return proofSummary; }
    public void setProofSummary(String proofSummary) { this.proofSummary = proofSummary; }

    public String getContactInfo() { return contactInfo; }
    public void setContactInfo(String contactInfo) { this.contactInfo = contactInfo; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isEscalated() { return escalated; }
    public void setEscalated(boolean escalated) { this.escalated = escalated; }

    public String getModeratorNote() { return moderatorNote; }
    public void setModeratorNote(String moderatorNote) { this.moderatorNote = moderatorNote; }

    public String getAdminDecisionNote() { return adminDecisionNote; }
    public void setAdminDecisionNote(String adminDecisionNote) { this.adminDecisionNote = adminDecisionNote; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
