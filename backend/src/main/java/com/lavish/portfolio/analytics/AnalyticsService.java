package com.lavish.portfolio.analytics;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@Slf4j @Service @RequiredArgsConstructor
public class AnalyticsService {

    private final VisitorEventRepository repo;

    /**
     * Record a visitor event with deduplication for PAGE_VIEW.
     * PAGE_VIEW: at most 1 per visitorId per day.
     * COMMENT, LIKE, CONTACT, RESUME_*: always recorded.
     * Wrapped in try/catch — analytics never crashes the portfolio.
     */
    public void record(HttpServletRequest request, String eventType) {
        try {
            String ip        = extractIp(request);
            String ua        = Optional.ofNullable(request.getHeader("User-Agent")).orElse("unknown");
            String visitorId = visitorKey(ip, ua);

            if ("PAGE_VIEW".equals(eventType)) {
                long existing = repo.countByVisitorIdAndEventTypeAndVisitDate(
                        visitorId, "PAGE_VIEW", LocalDate.now());
                if (existing > 0) return; // already counted today
            }

            VisitorEvent ev = new VisitorEvent();
            ev.setVisitorId(visitorId);
            ev.setIpAddress(ip);
            ev.setUserAgent(ua.length() > 500 ? ua.substring(0, 500) : ua);
            ev.setEventType(eventType);
            ev.setVisitDate(LocalDate.now());
            ev.setCreatedAt(Instant.now());
            repo.save(ev);
        } catch (Exception e) {
            log.warn("Analytics record failed (non-critical): {}", e.getMessage());
        }
    }

    public Map<String, Object> getSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        try {
            summary.put("totalUniqueVisitors", repo.countTotalUniqueVisitors());
            summary.put("todayUniqueVisitors", repo.countUniqueVisitorsByDate(LocalDate.now()));
            summary.put("todayPageViews",      repo.countByVisitDateAndEventType(LocalDate.now(), "PAGE_VIEW"));
            summary.put("todayComments",       repo.countByVisitDateAndEventType(LocalDate.now(), "COMMENT"));
            summary.put("todayLikes",          repo.countByVisitDateAndEventType(LocalDate.now(), "LIKE"));
            summary.put("todayContacts",       repo.countByVisitDateAndEventType(LocalDate.now(), "CONTACT"));
            summary.put("resumeDownloads",     repo.countByEventType("RESUME_DOWNLOAD"));
            summary.put("resumePreviews",      repo.countByEventType("RESUME_PREVIEW"));

            List<Map<String, Object>> daily = new ArrayList<>();
            for (Object[] row : repo.dailyUniqueVisitors()) {
                Map<String, Object> d = new LinkedHashMap<>();
                d.put("date",   row[0].toString());
                d.put("unique", row[1]);
                daily.add(d);
            }
            summary.put("dailyVisitors", daily);

            List<Map<String, Object>> topIps = new ArrayList<>();
            int i = 0;
            for (Object[] row : repo.topIpAddresses()) {
                if (i++ >= 10) break;
                Map<String, Object> r = new LinkedHashMap<>();
                r.put("ip",    row[0]);
                r.put("count", row[1]);
                topIps.add(r);
            }
            summary.put("topIps", topIps);
        } catch (Exception e) {
            log.warn("Analytics summary failed: {}", e.getMessage());
        }
        return summary;
    }

    public String visitorKey(HttpServletRequest request) {
        return visitorKey(extractIp(request),
            Optional.ofNullable(request.getHeader("User-Agent")).orElse(""));
    }
    private String visitorKey(String ip, String ua) {
        return Integer.toHexString((ip + "|" + ua).hashCode());
    }
    public String extractIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip != null && !ip.isBlank()) ip = ip.split(",")[0].trim();
        else ip = request.getRemoteAddr();
        return ip;
    }
}
