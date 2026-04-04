package com.lavish.portfolio.controller;
import com.lavish.portfolio.analytics.AnalyticsService;
import com.lavish.portfolio.dto.*;
import com.lavish.portfolio.filter.RateLimiterService;
import com.lavish.portfolio.service.EmailService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j @RestController @RequestMapping("/api") @RequiredArgsConstructor
public class ContactController {

    private final EmailService emailService;
    private final RateLimiterService rateLimiter;
    private final AnalyticsService analytics;

    @PostMapping("/contact")
    public ResponseEntity<ApiResponse> contact(
            @Valid @RequestBody ContactRequest req,
            HttpServletRequest httpReq) {
        String ip = analytics.extractIp(httpReq);
        if (!rateLimiter.allowContact(ip)) {
            return ResponseEntity.status(429)
                .body(ApiResponse.error("Too many requests. Please try again later."));
        }
        log.info("Contact from {} <{}>", req.getName(), req.getEmail());
        analytics.record(httpReq, "CONTACT");
        emailService.sendContactEmail(req);
        return ResponseEntity.ok(ApiResponse.ok("Message sent! I'll reply within 24 hours."));
    }

    @GetMapping("/health")
    public ResponseEntity<ApiResponse> health() {
        return ResponseEntity.ok(ApiResponse.ok("Portfolio backend running"));
    }
}
