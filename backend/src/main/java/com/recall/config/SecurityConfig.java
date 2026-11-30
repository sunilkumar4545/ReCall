package com.recall.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

/**
 * SecurityConfig
 * 
 * Enterprise Spring Security 6 Configuration:
 * - Stateless JWT Authentication
 * - BCrypt Password Hashing
 * - Strict Cross-Origin Resource Sharing (CORS)
 * - Fine-grained Role-Based Access Control (Admin & Authenticated Users)
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${cors.allowed-origins:*}")
    private String allowedOrigins;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // 1. Cross-Origin Resource Sharing (CORS)
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))

            // 2. Disable CSRF for stateless REST endpoints
            .csrf(AbstractHttpConfigurer::disable)

            // 3. Stateless Session Policy
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

            // 4. Request Authorization
            .authorizeHttpRequests(auth -> auth
                // Allow pre-flight CORS requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public Authentication Endpoints
                .requestMatchers("/api/auth/**").permitAll()

                // Health check & Actuator (Zero-scale monitoring)
                .requestMatchers("/actuator/health", "/health", "/error", "/api/health").permitAll()

                // Public OpenAPI / Swagger Documentation
                .requestMatchers(
                    "/v3/api-docs/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html"
                ).permitAll()

                // Public Read for Portfolio & Knowledge Base Exploration (Visitors & Guests)
                .requestMatchers(HttpMethod.GET, "/api/entries/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/storage/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/jobs/stream-status").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/ai/tokens").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/ai/chat").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/blogs", "/api/blogs/**").permitAll()

                // Admin Only: User Management, DB Backups & Local Vault GitOps
                .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/backup/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/local-vault/**").hasAuthority("ROLE_ADMIN")

                // All Mutating API operations (Create/Update/Delete blogs, entries & categories) strictly require authentication
                .requestMatchers(HttpMethod.POST, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.PATCH, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/blogs", "/api/blogs/**").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/entries/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/entries/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/entries/**").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/categories/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/categories/**").authenticated()
                .requestMatchers("/api/**").authenticated()

                .anyRequest().authenticated()
            )

            // 5. JWT Filter before UsernamePasswordAuthenticationFilter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

            // 6. Security Headers
            .headers(headers -> headers
                .frameOptions(HeadersConfigurer.FrameOptionsConfig::sameOrigin)
                .contentTypeOptions(HeadersConfigurer.ContentTypeOptionsConfig::disable)
            );

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        
        List<String> origins = Arrays.stream(allowedOrigins.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .collect(Collectors.toList());
        configuration.setAllowedOriginPatterns(origins);

        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(Arrays.asList(
            "Authorization",
            "Content-Type",
            "X-Requested-With",
            "Accept",
            "Origin",
            "Access-Control-Request-Method",
            "Access-Control-Request-Headers"
        ));
        configuration.setExposedHeaders(List.of("Authorization", "Content-Disposition"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
