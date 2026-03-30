package com.lavish.portfolio.controller;
import com.lavish.portfolio.dto.WsMessage;
import com.lavish.portfolio.service.LikeService;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequestMapping("/api") @RequiredArgsConstructor
public class LikeController {

    private final LikeService likeService;
    private final SimpMessagingTemplate broker;

    /** Returns current like count + whether this visitor has liked */
    @GetMapping("/likes")
    public ResponseEntity<?> getLikes(HttpServletRequest req) {
        String key = visitorKey(req);
        return ResponseEntity.ok(Map.of(
            "count", likeService.getCount(),
            "liked", likeService.hasLiked(key)
        ));
    }

    /** Toggle like, broadcast new count to all connected clients */
    @PostMapping("/likes/toggle")
    public ResponseEntity<?> toggle(HttpServletRequest req) {
        String key = visitorKey(req);
        long newCount = likeService.toggle(key);
        boolean liked = likeService.hasLiked(key);
        // Broadcast to all clients
        broker.convertAndSend("/topic/likes", new WsMessage<>("LIKE_COUNT", Map.of("count", newCount)));
        return ResponseEntity.ok(Map.of("count", newCount, "liked", liked));
    }

    /** Fingerprint: hash of IP + User-Agent — good enough for a portfolio */
    private String visitorKey(HttpServletRequest req) {
        String ip = req.getHeader("X-Forwarded-For");
        if (ip == null || ip.isBlank()) ip = req.getRemoteAddr();
        String ua = req.getHeader("User-Agent");
        return String.valueOf((ip + "|" + ua).hashCode());
    }
}
