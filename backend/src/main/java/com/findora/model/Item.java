package com.findora.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "items")
public class Item {

    @Id
    @Column(length = 32)
    private String id;

    @Column(nullable = false, length = 10)
    private String type; // LOST | FOUND

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "category_id", nullable = false, length = 40)
    private String categoryId;

    @JsonProperty("category")
    @Column(name = "category_name", nullable = false, length = 80)
    private String categoryName;

    @Column(name = "venue_type", nullable = false, length = 60)
    private String venueType;

    @Column(nullable = false, length = 220)
    private String location;

    @Column(name = "date_occurred", nullable = false)
    private LocalDate dateOccurred;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "private_verification_hint", nullable = false, columnDefinition = "TEXT")
    private String privateVerificationHint;

    @Column(name = "reporter_id", nullable = false, length = 32)
    private String reporterId;

    @Column(name = "reporter_name", nullable = false, length = 120)
    private String reporterName;

    @Column(name = "contact_masked", nullable = false, length = 160)
    private String contactMasked;

    @Column(nullable = false, length = 40)
    private String status = "Reported";

    @Column(nullable = false)
    private boolean flagged = false;

    @Column(name = "duplicate_of", length = 64)
    private String duplicateOf;

    @Column(name = "handover_spot", length = 180)
    private String handoverSpot = "";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Transient
    private String imageUrl = "";

    public Item() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getCategoryId() { return categoryId; }
    public void setCategoryId(String categoryId) { this.categoryId = categoryId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getVenueType() { return venueType; }
    public void setVenueType(String venueType) { this.venueType = venueType; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public LocalDate getDateOccurred() { return dateOccurred; }
    public void setDateOccurred(LocalDate dateOccurred) { this.dateOccurred = dateOccurred; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPrivateVerificationHint() { return privateVerificationHint; }
    public void setPrivateVerificationHint(String privateVerificationHint) { this.privateVerificationHint = privateVerificationHint; }

    public String getReporterId() { return reporterId; }
    public void setReporterId(String reporterId) { this.reporterId = reporterId; }

    public String getReporterName() { return reporterName; }
    public void setReporterName(String reporterName) { this.reporterName = reporterName; }

    public String getContactMasked() { return contactMasked; }
    public void setContactMasked(String contactMasked) { this.contactMasked = contactMasked; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public boolean isFlagged() { return flagged; }
    public void setFlagged(boolean flagged) { this.flagged = flagged; }

    public String getDuplicateOf() { return duplicateOf; }
    public void setDuplicateOf(String duplicateOf) { this.duplicateOf = duplicateOf; }

    public String getHandoverSpot() { return handoverSpot; }
    public void setHandoverSpot(String handoverSpot) { this.handoverSpot = handoverSpot; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
