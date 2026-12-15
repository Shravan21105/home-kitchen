package com.homekitchen.backend.config;

import com.homekitchen.backend.model.Admin;
import com.homekitchen.backend.repository.AdminRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Seeds default admin and staff accounts on startup if they do not already exist.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private final AdminRepository adminRepository;

    public DataInitializer(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @Override
    public void run(String... args) {
        List<Admin> defaults = List.of(
                new Admin("admin", "admin123", "Owner"),
                new Admin("owner", "owner123", "Owner"),
                new Admin("manager", "manager123", "Manager"),
                new Admin("cook", "cook123", "Cook")
        );

        for (Admin defaultAdmin : defaults) {
            if (adminRepository.findByUsername(defaultAdmin.getUsername()).isEmpty()) {
                adminRepository.save(defaultAdmin);
            }
        }
    }
}
