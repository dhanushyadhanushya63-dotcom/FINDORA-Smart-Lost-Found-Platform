package com.findora.controller;

import com.findora.model.Item;
import com.findora.service.ItemService;
import com.findora.service.MatchingService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final MatchingService matchingService;

    public ItemController(ItemService itemService, MatchingService matchingService) {
        this.itemService = itemService;
        this.matchingService = matchingService;
    }

    @GetMapping
    public List<Item> getAllItems() {
        return itemService.getAllItems();
    }

    @GetMapping("/{id}")
    public Item getItemById(@PathVariable String id) {
        return itemService.getById(id);
    }

    @GetMapping("/matches")
    public List<MatchingService.MatchPair> getSuggestedMatches() {
        return matchingService.findAllSuggestedPairs(itemService.getAllItems(), 55);
    }

    @PostMapping
    public Item createItem(@RequestBody Map<String, Object> payload) {
        return itemService.createItem(payload);
    }

    @PatchMapping("/{id}/status")
    public Item updateStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        return itemService.updateStatus(id, body.get("status"), body.get("handoverSpot"));
    }

    @PatchMapping("/{id}/flag")
    public Item toggleFlag(@PathVariable String id) {
        return itemService.toggleFlag(id);
    }

    @PatchMapping("/{id}/duplicate")
    public Item markDuplicate(@PathVariable String id, @RequestBody(required = false) Map<String, String> body) {
        String originalId = body != null ? body.get("originalId") : "Duplicate Listing";
        return itemService.markDuplicate(id, originalId);
    }
}
