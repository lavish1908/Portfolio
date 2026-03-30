package com.lavish.portfolio.model;
import jakarta.persistence.*;
import lombok.Data;

@Data @Entity @Table(name = "site_settings")
public class SiteSettings {
    @Id private Long id = 1L;

    @Column(name = "comments_enabled", nullable = false)
    private boolean commentsEnabled = true;

    /** BCrypt hash of admin password. Null until first login. */
    @Column(name = "admin_password_hash")
    private String adminPasswordHash;
}
