package com.findora.service;

import com.findora.model.Notification;
import com.findora.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notifRepo;

    public NotificationService(NotificationRepository notifRepo) {
        this.notifRepo = notifRepo;
    }

    public List<Notification> getAllNotifications() {
        return notifRepo.findAllByOrderByCreatedAtDesc();
    }

    public void markAllRead() {
        List<Notification> list = notifRepo.findAll();
        list.forEach(n -> n.setRead(true));
        notifRepo.saveAll(list);
    }
}
