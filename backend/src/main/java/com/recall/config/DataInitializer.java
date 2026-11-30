package com.recall.config;

import com.recall.entity.UserEntity;
import com.recall.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * DataInitializer
 * 
 * Guarantees that the initial Admin account (Recall4224) exists
 * with securely BCrypt-hashed credentials.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${recall.admin.initial-password:${ADMIN_INITIAL_PASSWORD:Sunny@90143@}}")
    private String adminInitialPassword;

    @Override
    public void run(String... args) {
        userRepository.findByUsernameIgnoreCase("Recall4224").ifPresentOrElse(
            user -> {
                // Ensure password hash and role are up-to-date
                if (user.getPasswordHash() == null || !passwordEncoder.matches(adminInitialPassword, user.getPasswordHash())) {
                    user.setPasswordHash(passwordEncoder.encode(adminInitialPassword));
                    user.setRole("ROLE_ADMIN");
                    user.setStatus("ACTIVE");
                    userRepository.save(user);
                    log.info("Updated admin Recall4224 credentials securely.");
                } else {
                    log.info("Admin user Recall4224 verified (Role: {}).", user.getRole());
                }
            },
            () -> {
                log.info("Seeding initial Admin user Recall4224 with BCrypt hashed credentials...");
                UserEntity admin = UserEntity.builder()
                        .username("Recall4224")
                        .name("Admin Recall4224")
                        .email("recall4224@recall.internal")
                        .passwordHash(passwordEncoder.encode(adminInitialPassword))
                        .role("ROLE_ADMIN")
                        .status("ACTIVE")
                        .provider("LOCAL")
                        .createdBy("SYSTEM")
                        .build();
                userRepository.save(admin);
                log.info("Admin user Recall4224 created successfully.");
            }
        );
    }
}
