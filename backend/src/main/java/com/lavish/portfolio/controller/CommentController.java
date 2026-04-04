package com.lavish.portfolio.controller;
import com.lavish.portfolio.analytics.AnalyticsService;
import com.lavish.portfolio.dto.*;
import com.lavish.portfolio.filter.BadWordFilter;
import com.lavish.portfolio.filter.RateLimiterService;
import com.lavish.portfolio.security.AdminAuthService;
import com.lavish.portfolio.security.AdminSessionManager;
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

    private final CommentService      commentService;
    private final SimpMessagingTemplate broker;
    private final RateLimiterService  rateLimiter;
    private final BadWordFilter       badWordFilter;
    private final AnalyticsService    analytics;
    private final AdminAuthService    adminAuth;
    private final AdminSessionManager sessionManager;

    /** Public: fetch visible comments — no analytics here */
    @GetMapping("/comments")
    public ResponseEntity<?> getComments() {
        return ResponseEntity.ok(Map.of(
            "comments", commentService.getVisibleComments(),
            "enabled",  commentService.isCommentsEnabled()
        ));
    }

    /** Record a single page view (called once on app mount, deduplicated server-side) */
    @PostMapping("/analytics/pageview")
    public ResponseEntity<?> recordPageView(HttpServletRequest req) {
        analytics.record(req, "PAGE_VIEW");
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PostMapping("/comments")
    public ResponseEntity<?> addComment(
            @Valid @RequestBody CommentRequest req,
            HttpServletRequest httpReq) {

        if (req.getHoneypot() != null && !req.getHoneypot().isBlank()) {
            log.warn("Honeypot triggered from {}", analytics.extractIp(httpReq));
            return ResponseEntity.ok(ApiResponse.ok("Posted!"));
        }
        if (!commentService.isCommentsEnabled())
            return ResponseEntity.status(403).body(ApiResponse.error("Guestbook is currently paused."));

        String ip = analytics.extractIp(httpReq);
        if (!rateLimiter.allowComment(ip))
            return ResponseEntity.status(429)
                .body(ApiResponse.error("Hourly comment limit reached. Please try again later."));

        if (badWordFilter.containsBadWord(req.getName()) || badWordFilter.containsBadWord(req.getMessage()))
            return ResponseEntity.status(400).body(ApiResponse.error(badWordFilter.getRejectionMessage()));

        // Smart duplicate check: ip + name + message
        if (commentService.isDuplicateRecent(ip, req.getName(), req.getMessage()))
            return ResponseEntity.status(400)
                .body(ApiResponse.error("Duplicate message detected. Please wait a few minutes."));

        log.info("New comment from {} ({})", req.getName(), ip);
        CommentDto saved = commentService.addComment(req.getName(), req.getMessage(), ip);
        analytics.record(httpReq, "COMMENT");
        broker.convertAndSend("/topic/comments", new WsMessage<>("NEW_COMMENT", saved));
        return ResponseEntity.ok(saved);
    }

    /* ── Admin — session-token based ──────────────────────────────────────── */

    @PostMapping("/admin/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String pwd = body.get("password");
        if (!adminAuth.verify(pwd))
            return ResponseEntity.status(401).body(ApiResponse.error("Invalid password"));
        // New login invalidates any existing session
        String token = sessionManager.createSession();
        return ResponseEntity.ok(Map.of("token", token, "message", "Authenticated"));
    }

    @PostMapping("/admin/logout")
    public ResponseEntity<?> logout(@RequestHeader(value="X-Admin-Token", required=false) String t) {
        sessionManager.invalidate();
        return ResponseEntity.ok(ApiResponse.ok("Logged out"));
    }

    private boolean isAdmin(String token) {
        return sessionManager.isValid(token);
    }

    @GetMapping("/admin/comments")
    public ResponseEntity<?> adminGetComments(@RequestHeader("X-Admin-Token") String token) {
        if (!isAdmin(token)) return ResponseEntity.status(401).body(ApiResponse.error("Session expired. Please login again."));
        return ResponseEntity.ok(commentService.getAllCommentsForAdmin());
    }

    @DeleteMapping("/admin/comments/{id}")
    public ResponseEntity<?> deleteComment(@PathVariable Long id,
                                           @RequestHeader("X-Admin-Token") String token) {
        if (!isAdmin(token)) return ResponseEntity.status(401).body(ApiResponse.error("Session expired."));
        commentService.deleteComment(id);
        broker.convertAndSend("/topic/comments", new WsMessage<>("DELETE_COMMENT", Map.of("id", id)));
        return ResponseEntity.ok(ApiResponse.ok("Deleted"));
    }

    /** Toggle individual comment visibility (show/hide without deleting) */
    @PostMapping("/admin/comments/{id}/toggle-visibility")
    public ResponseEntity<?> toggleVisibility(@PathVariable Long id,
                                              @RequestHeader("X-Admin-Token") String token) {
        if (!isAdmin(token)) return ResponseEntity.status(401).body(ApiResponse.error("Session expired."));
        boolean nowVisible = commentService.toggleCommentVisibility(id);
        if (!nowVisible)
            broker.convertAndSend("/topic/comments", new WsMessage<>("HIDE_COMMENT", Map.of("id", id)));
        return ResponseEntity.ok(Map.of("visible", nowVisible));
    }

    @PostMapping("/admin/comments/toggle")
    public ResponseEntity<?> toggleComments(@RequestHeader("X-Admin-Token") String token) {
        if (!isAdmin(token)) return ResponseEntity.status(401).body(ApiResponse.error("Session expired."));
        boolean enabled = commentService.toggleCommentsEnabled();
        broker.convertAndSend("/topic/comments", new WsMessage<>("COMMENTS_TOGGLE", Map.of("enabled", enabled)));
        return ResponseEntity.ok(Map.of("enabled", enabled));
    }

    @GetMapping("/admin/analytics")
    public ResponseEntity<?> getAnalytics(@RequestHeader("X-Admin-Token") String token) {
        if (!isAdmin(token)) return ResponseEntity.status(401).body(ApiResponse.error("Session expired."));
        return ResponseEntity.ok(analytics.getSummary());
    }
}
