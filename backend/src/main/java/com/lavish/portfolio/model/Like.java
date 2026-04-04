package com.lavish.portfolio.model;
import jakarta.persistence.*;
import lombok.Data;
import java.time.Instant;

@Data @Entity @Table(name = "likes")
public class Like {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "visitor_key", unique = true, nullable = false)
    private String visitorKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
