package com.lavish.portfolio.analytics;
import jakarta.persistence.*;
import lombok.Data;
import java.time.Instant;
import java.time.LocalDate;

@Data @Entity @Table(name = "visitor_events")
public class VisitorEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "visitor_id", nullable = false)       // hash(IP+UA)
    private String visitorId;

    @Column(name = "ip_address")
    private String ipAddress;

    @Column(name = "user_agent", length = 500)
    private String userAgent;

    @Column(name = "event_type", nullable = false)       // PAGE_VIEW, COMMENT, LIKE, CONTACT
    private String eventType;

    @Column(name = "visit_date", nullable = false)
    private LocalDate visitDate;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
