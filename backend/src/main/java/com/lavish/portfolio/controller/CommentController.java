package com.lavish.portfolio.controller;
import com.lavish.portfolio.analytics.AnalyticsService;
import com.lavish.portfolio.dto.*;
import com.lavish.portfolio.filter.BadWordFilter;
import com.lavish.portfolio.filter.RateLimiterService;
import com.lavish.portfolio.security.AdminAuthService;
import com.lavish.portfolio.service.CommentService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@Slf4j @RestController @RequestMapping("/api") @RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;
    private final SimpMessagingTemplate broker;
    private final RateLimiterService rateLimiter;
    private final BadWordFilter badWordFilter;
    private final AnalyticsService analytics;
    private final AdminAuthService adminAuth;

    @GetMapping("/comments")
    public ResponseEntity<?> getComments(HttpServletRequest req) {
        analytics.record(req, "PAGE_VIEW");
        return ResponseEntity.ok(Map.of(
            "comments", commentService.getVisibleComments(),
            "enabled",  commentService.isCommentsEnabled()
        ));
    }

    @PostMapping("/comments")
    public ResponseEntity<?> addComment(
            @Valid @RequestBody CommentRequest req,
            HttpServletRequest httpReq) {

        // 1. Honeypot check — bots fill hidden field, humans leave it empty
        if (req.getHoneypot() != null && !req.getHoneypot().isBlank()) {
            log.warn("Honeypot triggered from IP: {}", analytics.extractIp(httpReq));
            // Return 200 to fool bots — but don't save anything
            return ResponseEntity.ok(ApiResponse.ok("Posted!"));
        }

        // 2. Comments enabled check
        if (!commentService.isCommentsEnabled()) {
            return ResponseEntity.status(403).body(ApiResponse.error("Guestbook is currently paused."));
        }

        // 3. Rate limit
        String ip = analytics.extractIp(httpReq);
        if (!rateLimiter.allowComment(ip)) {
            log.warn("Rate limit hit for comment from IP: {}", ip);
            return ResponseEntity.status(429)
                .body(ApiResponse.error("Hourly comment limit reached. Please try again later."));
        }

        // 4. Bad word filter
        if (badWordFilter.containsBadWord(req.getName()) || badWordFilter.containsBadWord(req.getMessage())) {
            log.warn("Bad word detected in comment from IP: {}", ip);
            return ResponseEntity.status(400).body(ApiResponse.error(badWordFilter.getRejectionMessage()));
        }

        // 5. Duplicate content check (same message from same IP in last 10 mins)
        if (commentService.isDuplicateRecent(ip, req.getMessage())) {
            return ResponseEntity.status(400).body(ApiResponse.error("Duplicate message detected."));
        }

        log.info("New comment from {} ({})", req.getName(), ip);
        CommentDto saved = commentService.addComment(req.getName(), req.getMessage(), ip);
        analytics.record(httpReq, "COMMENT");
        broker.convertAndSend("/topic/comments", new WsMessage<>("NEW_COMMENT", saved));
        return ResponseEntity.ok(saved);
    }

    /* ── Admin ─────────────────────────────────────────────────────────────── */

    @PostMapping("/admin/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String pwd = body.get("password");
        if (adminAuth.verify(pwd)) {
            return ResponseEntity.ok(ApiResponse.ok("Authenticated"));
        }
        return ResponseEntity.status(401).body(ApiResponse.error("Invalid password"));
    }

    @GetMapping("/admin/comments")
    public ResponseEntity<?> adminGetComments(@RequestHeader("X-Admin-Password") String pwd) {
        if (!adminAuth.verify(pwd)) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return ResponseEntity.ok(commentService.getAllCommentsForAdmin());
    }

    @DeleteMapping("/admin/comments/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id,
                                           @RequestHeader("X-Admin-Password") String pwd) {
        if (!adminAuth.verify(pwd)) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        commentService.deleteComment(id);
        broker.convertAndSend("/topic/comments", new WsMessage<>("DELETE_COMMENT", Map.of("id", id)));
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }

    @PostMapping("/admin/comments/toggle")
    public ResponseEntity<?> toggleComments(@RequestHeader("X-Admin-Password") String pwd) {
        if (!adminAuth.verify(pwd)) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        boolean enabled = commentService.toggleCommentsEnabled();
        broker.convertAndSend("/topic/comments", new WsMessage<>("COMMENTS_TOGGLE", Map.of("enabled", enabled)));
        return ResponseEntity.ok(Map.of("enabled", enabled));
    }

    @GetMapping("/admin/analytics")
    public ResponseEntity<?> getAnalytics(@RequestHeader("X-Admin-Password") String pwd) {
        if (!adminAuth.verify(pwd)) return ResponseEntity.status(401).body(ApiResponse.error("Unauthorized"));
        return ResponseEntity.ok(analytics.getSummary());
    }
}
