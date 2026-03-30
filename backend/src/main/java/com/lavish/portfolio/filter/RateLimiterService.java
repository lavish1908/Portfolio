package com.lavish.portfolio.filter;
import com.github.benmanes.caffeine.cache.Cache;
import io.github.bucket4j.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.time.Duration;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Per-IP rate limiter using Bucket4j (in-memory).
 * Limits are intentionally generous to avoid blocking real users.
 */
@Slf4j @Service
public class RateLimiterService {

    @Value("${rate.limit.comments.per.hour:5}")
    private int commentsPerHour;

    @Value("${rate.limit.contact.per.hour:3}")
    private int contactPerHour;

    private final Map<String, Bucket> commentBuckets = new ConcurrentHashMap<>();
    private final Map<String, Bucket> contactBuckets = new ConcurrentHashMap<>();

    public boolean allowComment(String ip) {
        return commentBuckets
            .computeIfAbsent(ip, k -> Bucket.builder()
                .addLimit(Bandwidth.classic(commentsPerHour,
                    Refill.intervally(commentsPerHour, Duration.ofHours(1))))
                .build())
            .tryConsume(1);
    }

    public boolean allowContact(String ip) {
        return contactBuckets
            .computeIfAbsent(ip, k -> Bucket.builder()
                .addLimit(Bandwidth.classic(contactPerHour,
                    Refill.intervally(contactPerHour, Duration.ofHours(1))))
                .build())
            .tryConsume(1);
    }
}
