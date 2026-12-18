package com.findora.controller;

import com.findora.model.User;
import com.findora.service.AuthService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/auth/login")
    public Map<String, Object> login(@RequestBody Map<String, String> body) {
        return authService.login(
                body.get("email"),
                body.get("password"),
                body.get("expectedRole")
        );
    }

    @PostMapping("/auth/register")
    public Map<String, Object> register(@RequestBody Map<String, String> body) {
        return authService.register(body);
    }

    @GetMapping("/users")
    public List<User> listUsers() {
        return authService.getAllUsers();
    }

    @PatchMapping("/users/{id}/toggle-active")
    public User toggleActive(@PathVariable String id) {
        return authService.toggleActive(id);
    }
}
