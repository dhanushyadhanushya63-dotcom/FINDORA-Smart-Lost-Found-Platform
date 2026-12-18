package com.findora.service;

import com.findora.model.Item;
import org.springframework.stereotype.Service;

import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class MatchingService {

    private static final Set<String> STOP_WORDS = Set.of(
            "the", "and", "with", "near", "from", "lost", "found", "item", "card",
            "for", "was", "inside", "have", "this", "that", "after", "around"
    );

    public record MatchResult(Item item, int score, List<String> reasons) {}
    public record MatchPair(Item lost, Item found, int score, List<String> reasons) {}

    public MatchResult scorePair(Item a, Item b) {
        if (a == null || b == null || a.getId().equals(b.getId())) {
            return new MatchResult(b, 0, List.of());
        }
        if (a.getType().equalsIgnoreCase(b.getType())) {
            return new MatchResult(b, 0, List.of());
        }
        if ("Returned".equalsIgnoreCase(a.getStatus()) || "Returned".equalsIgnoreCase(b.getStatus())) {
            return new MatchResult(b, 0, List.of());
        }

        boolean sameCategory = a.getCategoryName().equalsIgnoreCase(b.getCategoryName());
        boolean compatibleElectronics =
                ("Phone".equalsIgnoreCase(a.getCategoryName()) && "Electronics".equalsIgnoreCase(b.getCategoryName())) ||
                ("Electronics".equalsIgnoreCase(a.getCategoryName()) && "Phone".equalsIgnoreCase(b.getCategoryName()));

        if (!sameCategory && !compatibleElectronics) {
            return new MatchResult(b, 0, List.of());
        }

        int score = 0;
        List<String> reasons = new ArrayList<>();

        if (sameCategory) {
            score += 45;
            reasons.add("Same category (" + a.getCategoryName() + ")");
        } else {
            score += 25;
            reasons.add("Related electronics category");
        }

        if (a.getVenueType().equalsIgnoreCase(b.getVenueType())) {
            score += 20;
            reasons.add("Same space (" + a.getVenueType() + ")");
        }

        Set<String> tokensA = tokenize(a.getTitle() + " " + a.getDescription() + " " + a.getLocation());
        Set<String> tokensB = tokenize(b.getTitle() + " " + b.getDescription() + " " + b.getLocation());
        List<String> shared = tokensA.stream().filter(tokensB::contains).toList();

        if (!shared.isEmpty()) {
            score += Math.min(30, shared.size() * 10);
            reasons.add("Keywords: " + String.join(", ", shared.stream().limit(3).toList()));
        }

        if (a.getDateOccurred() != null && b.getDateOccurred() != null) {
            long days = Math.abs(ChronoUnit.DAYS.between(a.getDateOccurred(), b.getDateOccurred()));
            if (days <= 2) {
                score += 10;
                reasons.add("Occurred within 48 hrs");
            }
        }

        return new MatchResult(b, Math.min(99, score), reasons);
    }

    public List<MatchResult> findMatchesForItem(Item target, List<Item> allItems, int threshold) {
        return allItems.stream()
                .map(candidate -> scorePair(target, candidate))
                .filter(res -> res.score() >= threshold)
                .sorted(Comparator.comparingInt(MatchResult::score).reversed())
                .toList();
    }

    public List<MatchPair> findAllSuggestedPairs(List<Item> allItems, int threshold) {
        List<Item> lostList = allItems.stream()
                .filter(i -> "LOST".equalsIgnoreCase(i.getType()) && !"Returned".equalsIgnoreCase(i.getStatus()))
                .toList();
        List<Item> foundList = allItems.stream()
                .filter(i -> "FOUND".equalsIgnoreCase(i.getType()) && !"Returned".equalsIgnoreCase(i.getStatus()))
                .toList();

        List<MatchPair> pairs = new ArrayList<>();
        for (Item lost : lostList) {
            for (Item found : foundList) {
                MatchResult res = scorePair(lost, found);
                if (res.score() >= threshold) {
                    pairs.add(new MatchPair(lost, found, res.score(), res.reasons()));
                }
            }
        }
        pairs.sort(Comparator.comparingInt(MatchPair::score).reversed());
        return pairs;
    }

    private Set<String> tokenize(String text) {
        Set<String> tokens = new HashSet<>();
        if (text == null) return tokens;
        for (String w : text.toLowerCase().replaceAll("[^a-z0-9\\s]", " ").split("\\s+")) {
            if (w.length() >= 3 && !STOP_WORDS.contains(w)) {
                tokens.add(w);
            }
        }
        return tokens;
    }
}

// Scoring: Category (45) + Venue (20) + Keywords (up to 30) + Date <= 48h (10)
