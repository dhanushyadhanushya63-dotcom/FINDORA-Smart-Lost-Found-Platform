package com.findora.controller;

import com.findora.model.Notification;
import com.findora.service.NotificationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<Notification> getAllNotifications() {
        return notificationService.getAllNotifications();
    }

    @PatchMapping("/read-all")
    public Map<String, Object> markAllRead() {
        notificationService.markAllRead();
        return Map.of("ok", true);
    }
}
