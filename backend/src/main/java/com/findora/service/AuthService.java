package com.findora.service;

import com.findora.model.User;
import com.findora.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class AuthService {

    private static final Set<String> ALLOWED_ROLES = Set.of("user", "moderator", "admin");
    private final UserRepository userRepo;

    public AuthService(UserRepository userRepo) {
        this.userRepo = userRepo;
    }

    public List<User> getAllUsers() {
        return userRepo.findAll();
    }

    public Map<String, Object> login(String email, String password, String expectedRole) {
        var opt = userRepo.findByEmailIgnoreCase(email == null ? "" : email.trim());
        if (opt.isEmpty()) {
            return Map.of("ok", false, "error", "No account found with that email.");
        }
        User user = opt.get();
        if (!user.isActive()) {
            return Map.of("ok", false, "error", "This account has been suspended by an Administrator.");
        }
        if (password != null && !password.isBlank() && !password.equals(user.getPassword())) {
            return Map.of("ok", false, "error", "Incorrect password. (Demo accounts use: demo1234)");
        }
        if (expectedRole != null && !expectedRole.isBlank() && !user.getRole().equalsIgnoreCase(expectedRole)) {
            return Map.of("ok", false, "error",
                    "This email belongs to a " + user.getRole().toUpperCase() + " account.");
        }
        return Map.of("ok", true, "user", user);
    }

    public Map<String, Object> register(Map<String, String> body) {
        String email = body.getOrDefault("email", "").trim();
        if (email.isEmpty() || userRepo.existsByEmailIgnoreCase(email)) {
            return Map.of("ok", false, "error", "An account with this email already exists or is invalid.");
        }

        String rawRole = body.getOrDefault("role", "user").toLowerCase();
        String safeRole = ALLOWED_ROLES.contains(rawRole) ? rawRole : "user";

        User user = new User();
        user.setId(safeRole.substring(0, 3) + "-" + String.valueOf(System.currentTimeMillis()).substring(8));
        user.setName(body.getOrDefault("name", "Community User").trim());
        user.setEmail(email);
        user.setPhone(body.getOrDefault("phone", "").trim());
        user.setOrganization(body.getOrDefault("organization", "Community Member").trim());
        user.setPassword(body.getOrDefault("password", "demo1234"));
        user.setRole(safeRole);
        user.setActive(true);
        user.setJoinedAt(LocalDate.now());

        User saved = userRepo.save(user);
        return Map.of("ok", true, "user", saved);
    }

    public User toggleActive(String userId) {
        User user = userRepo.findById(userId).orElseThrow();
        user.setActive(!user.isActive());
        return userRepo.save(user);
    }
}
