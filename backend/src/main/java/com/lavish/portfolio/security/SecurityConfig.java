package com.lavish.portfolio.security;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

@Configuration @EnableWebSecurity
public class SecurityConfig {

    @Bean
    public BCryptPasswordEncoder bcryptEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // Disable CSRF — we use stateless REST + custom X-Admin-Password header
            .csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints — portfolio visitors
                .requestMatchers(
                    "/api/health", "/api/likes/**", "/api/comments",
                    "/api/contact", "/api/resume", "/api/resume/preview-url", "/ws/**", "/h2-console/**"
                ).permitAll()
                // Admin endpoints — checked via X-Admin-Password header in controller
                .requestMatchers("/api/admin/**").permitAll() // header auth done in controller
                .anyRequest().permitAll()
            )
            // Allow H2 console iframe in dev
            .headers(h -> h.frameOptions(f -> f.sameOrigin()));
        return http.build();
    }
}
