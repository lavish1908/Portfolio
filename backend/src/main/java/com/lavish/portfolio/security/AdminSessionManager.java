package com.lavish.portfolio.security;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Enforces single admin session.
 * New login invalidates the previous token immediately.
 * Token expires after 8 hours.
 */
@Slf4j
@Component
public class AdminSessionManager {
    private static final long TTL_SECONDS = 8 * 3600L;

    private final AtomicReference<String>  token     = new AtomicReference<>(null);
    private final AtomicReference<Instant> createdAt = new AtomicReference<>(null);

    public String createSession() {
        String t = UUID.randomUUID().toString();
        token.set(t);
        createdAt.set(Instant.now());
        log.info("Admin session created — any previous session invalidated.");
        return t;
    }

    public boolean isValid(String t) {
        if (t == null || t.isBlank()) return false;
        String active = token.get();
        if (active == null || !active.equals(t)) return false;
        Instant ts = createdAt.get();
        if (ts == null || Instant.now().isAfter(ts.plusSeconds(TTL_SECONDS))) {
            invalidate(); return false;
        }
        return true;
    }

    public void invalidate() {
        token.set(null); createdAt.set(null);
        log.info("Admin session invalidated.");
    }
}
