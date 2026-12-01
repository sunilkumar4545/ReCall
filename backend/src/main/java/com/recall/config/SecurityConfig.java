package com.recall.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.recall.dto.response.ApiResponse;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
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
 * - Clean 401 Unauthorized vs 403 Forbidden JSON responses
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final ObjectMapper objectMapper;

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

            // 4. Clean 401 Unauthorized & 403 Forbidden JSON Handlers
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((request, response, authException) -> {
                    response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    objectMapper.writeValue(response.getOutputStream(),
                            ApiResponse.error("Authentication required: Please log in to perform this operation."));
                })
                .accessDeniedHandler((request, response, accessDeniedException) -> {
                    response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    objectMapper.writeValue(response.getOutputStream(),
                            ApiResponse.error("Access denied: You do not have permission for this operation."));
                })
            )

            // 5. Request Authorization
            .authorizeHttpRequests(auth -> auth
                // Allow pre-flight CORS requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // Public Authentication Endpoints
                .requestMatchers("/api/auth/login").permitAll()
                .requestMatchers("/api/auth/me").authenticated()

                // Health check & Actuator (Zero-scale monitoring)
                .requestMatchers("/actuator/health", "/health", "/error", "/api/health").permitAll()

                // Public OpenAPI / Swagger Documentation
                .requestMatchers(
                    "/v3/api-docs/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html"
                ).permitAll()

                // Public Read for Portfolio & Knowledge Base Exploration (Visitors & Guests)
                .requestMatchers(HttpMethod.GET, "/api/entries", "/api/entries/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/categories", "/api/categories/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/blogs", "/api/blogs/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/local-notes", "/api/local-notes/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/jobs", "/api/jobs/stats", "/api/jobs/stream-status").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/storage/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/ai/tokens").permitAll()

                // Telegram Listener background job ingestion endpoint
                .requestMatchers(HttpMethod.POST, "/api/jobs/ingest").permitAll()

                // Admin Only: User Management, DB Backups & Local Markdown Vault GitOps Writes
                .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers("/api/backup/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/local-notes", "/api/local-notes/**").hasAuthority("ROLE_ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/local-notes", "/api/local-notes/**").hasAuthority("ROLE_ADMIN")

                // All Mutating API operations & AI Chat strictly require authentication
                .requestMatchers(HttpMethod.POST, "/api/ai/chat").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/jobs/stream-status").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/jobs/**").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.PATCH, "/api/blogs", "/api/blogs/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/blogs", "/api/blogs/**").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/entries", "/api/entries/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/entries", "/api/entries/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/entries", "/api/entries/**").authenticated()

                .requestMatchers(HttpMethod.POST, "/api/categories", "/api/categories/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/categories", "/api/categories/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/categories", "/api/categories/**").authenticated()

                .requestMatchers("/api/**").authenticated()
                .anyRequest().authenticated()
            )

            // 6. JWT Filter before UsernamePasswordAuthenticationFilter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

            // 7. Security Headers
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
