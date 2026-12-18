package com.findora.service;

import com.findora.model.*;
import com.findora.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class ItemService {

    private final ItemRepository itemRepo;
    private final CategoryRepository categoryRepo;
    private final ItemImageRepository imageRepo;
    private final UserRepository userRepo;
    private final NotificationRepository notifRepo;
    private final MatchingService matchingService;

    public ItemService(
            ItemRepository itemRepo,
            CategoryRepository categoryRepo,
            ItemImageRepository imageRepo,
            UserRepository userRepo,
            NotificationRepository notifRepo,
            MatchingService matchingService) {
        this.itemRepo = itemRepo;
        this.categoryRepo = categoryRepo;
        this.imageRepo = imageRepo;
        this.userRepo = userRepo;
        this.notifRepo = notifRepo;
        this.matchingService = matchingService;
    }

    public List<Item> getAllItems() {
        List<Item> items = itemRepo.findAllByOrderByCreatedAtDesc();
        items.forEach(this::attachPrimaryImage);
        return items;
    }

    public Item getById(String id) {
        Item item = itemRepo.findById(id).orElse(null);
        if (item != null) attachPrimaryImage(item);
        return item;
    }

    @Transactional
    public Item createItem(Map<String, Object> payload) {
        String reporterId = String.valueOf(payload.getOrDefault("reporterId", "usr-1"));
        User reporter = userRepo.findById(reporterId).orElseGet(() -> userRepo.findAll().stream().findFirst().orElseThrow());

        String catName = String.valueOf(payload.getOrDefault("category", "ID Card"));
        Category cat = categoryRepo.findByNameIgnoreCase(catName)
                .orElseGet(() -> new Category(catName.toLowerCase().replaceAll("\\s+", "-"), catName, "package"));

        long count = itemRepo.count() + 1001;
        Item item = new Item();
        item.setId("ITM-" + count);
        item.setType(String.valueOf(payload.getOrDefault("type", "LOST")).toUpperCase());
        item.setTitle(String.valueOf(payload.getOrDefault("title", "")).trim());
        item.setCategoryId(cat.getId());
        item.setCategoryName(cat.getName());
        item.setVenueType(String.valueOf(payload.getOrDefault("venueType", "College")));
        item.setLocation(String.valueOf(payload.getOrDefault("location", "")).trim());
        item.setDateOccurred(LocalDate.parse(String.valueOf(payload.getOrDefault("dateOccurred", LocalDate.now().toString()))));
        item.setDescription(String.valueOf(payload.getOrDefault("description", "")).trim());
        item.setPrivateVerificationHint(String.valueOf(payload.getOrDefault("privateVerificationHint", "")).trim());
        item.setReporterId(reporter.getId());
        item.setReporterName(reporter.getName());
        item.setContactMasked(maskEmail(reporter.getEmail()));
        item.setStatus("Reported");
        item.setHandoverSpot(String.valueOf(payload.getOrDefault("handoverSpot", "")).trim());
        item.setCreatedAt(LocalDateTime.now());

        Item saved = itemRepo.save(item);

        String imageUrl = String.valueOf(payload.getOrDefault("imageUrl", ""));
        if (!imageUrl.isBlank()) {
            ItemImage img = new ItemImage();
            img.setItemId(saved.getId());
            img.setImageUrl(imageUrl);
            img.setPrimary(true);
            imageRepo.save(img);
            saved.setImageUrl(imageUrl);
        }

        // Run smart matching rules against existing items
        List<MatchingService.MatchResult> matches = matchingService.findMatchesForItem(saved, itemRepo.findAll(), 55);
        if (!matches.isEmpty()) {
            saved.setStatus("Possible Match");
            itemRepo.save(saved);

            Item matched = matches.get(0).item();
            matched.setStatus("Possible Match");
            itemRepo.save(matched);
        }

        Notification n = new Notification();
        n.setId("NTF-" + String.valueOf(System.currentTimeMillis()).substring(7));
        n.setUserId(reporter.getId());
        n.setTitle(saved.getType() + " Report Published");
        n.setMessage(saved.getId() + ": \"" + saved.getTitle() + "\" is now live.");
        n.setType("info");
        notifRepo.save(n);

        return saved;
    }

    public Item updateStatus(String itemId, String status, String handoverSpot) {
        Item item = itemRepo.findById(itemId).orElseThrow();
        if (status != null && !status.isBlank()) item.setStatus(status);
        if (handoverSpot != null && !handoverSpot.isBlank()) item.setHandoverSpot(handoverSpot);
        Item saved = itemRepo.save(item);
        attachPrimaryImage(saved);
        return saved;
    }

    public Item toggleFlag(String itemId) {
        Item item = itemRepo.findById(itemId).orElseThrow();
        item.setFlagged(!item.isFlagged());
        Item saved = itemRepo.save(item);
        attachPrimaryImage(saved);
        return saved;
    }

    public Item markDuplicate(String itemId, String originalId) {
        Item item = itemRepo.findById(itemId).orElseThrow();
        item.setDuplicateOf(originalId != null && !originalId.isBlank() ? originalId : "Duplicate Listing");
        item.setFlagged(true);
        Item saved = itemRepo.save(item);
        attachPrimaryImage(saved);
        return saved;
    }

    private void attachPrimaryImage(Item item) {
        imageRepo.findFirstByItemIdAndIsPrimaryTrue(item.getId())
                .ifPresent(img -> item.setImageUrl(img.getImageUrl()));
    }

    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "Verified User";
        String[] parts = email.split("@", 2);
        return parts[0].charAt(0) + "***@" + parts[1];
    }
}
