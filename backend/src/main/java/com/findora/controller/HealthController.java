package com.findora.controller;

import com.findora.service.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final AuthService authService;
    private final ItemService itemService;
    private final ClaimService claimService;
    private final NotificationService notificationService;

    public HealthController(
            AuthService authService,
            ItemService itemService,
            ClaimService claimService,
            NotificationService notificationService) {
        this.authService = authService;
        this.itemService = itemService;
        this.claimService = claimService;
        this.notificationService = notificationService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "FINDORA Spring Boot + MySQL API");
    }

    @GetMapping("/bootstrap")
    public Map<String, Object> bootstrap() {
        return Map.of(
                "users", authService.getAllUsers(),
                "items", itemService.getAllItems(),
                "claims", claimService.getAllClaims(),
                "notifications", notificationService.getAllNotifications()
        );
    }
}
