package com.homekitchen.backend.controller;

import com.homekitchen.backend.dto.LoginRequest;
import com.homekitchen.backend.dto.LoginResponse;
import com.homekitchen.backend.model.Admin;
import com.homekitchen.backend.repository.AdminRepository;
import com.homekitchen.backend.security.JWTUtil;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AdminRepository adminRepository;
    private final JWTUtil jwtUtil;

    public AuthController(AdminRepository adminRepository,
                          JWTUtil jwtUtil) {
        this.adminRepository = adminRepository;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request
    ) {
        if (request == null
                || request.getUsername() == null || request.getUsername().isBlank()
                || request.getPassword() == null || request.getPassword().isBlank()) {
            return ResponseEntity
                    .badRequest()
                    .body("Username and password are required");
        }

        Optional<Admin> adminOptional =
                adminRepository.findByUsername(
                        request.getUsername().trim()
                );

        if (adminOptional.isEmpty()) {

            return ResponseEntity
                    .badRequest()
                    .body("Invalid username");
        }

        Admin admin = adminOptional.get();

        // TEMPORARY PLAIN TEXT PASSWORD CHECK
        if (admin.getPassword() == null || !admin.getPassword().equals(
                request.getPassword()
        )) {

            return ResponseEntity
                    .badRequest()
                    .body("Invalid password");
        }

        String token =
                jwtUtil.generateToken(
                        admin.getUsername()
                );

        return ResponseEntity.ok(
                new LoginResponse(
                        token,
                        admin.getUsername(),
                        admin.getRole()
                )
        );
    }
}