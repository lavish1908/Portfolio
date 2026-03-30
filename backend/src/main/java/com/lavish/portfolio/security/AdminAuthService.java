package com.lavish.portfolio.security;
import com.lavish.portfolio.model.SiteSettings;
import com.lavish.portfolio.repository.SiteSettingsRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j @Service @RequiredArgsConstructor
public class AdminAuthService {

    private final SiteSettingsRepository settingsRepo;
    private final BCryptPasswordEncoder bcrypt;

    @Value("${admin.initial.password:changeme123}")
    private String initialPassword;

    /**
     * On startup: if no password hash is stored yet, hash the initial password and save it.
     * After that, admin.initial.password in .env is ignored.
     */
    @PostConstruct
    public void initAdminPassword() {
        SiteSettings settings = settingsRepo.findById(1L).orElseGet(() -> {
            SiteSettings s = new SiteSettings();
            s.setCommentsEnabled(true);
            return s;
        });
        if (settings.getAdminPasswordHash() == null) {
            settings.setAdminPasswordHash(bcrypt.encode(initialPassword));
            settingsRepo.save(settings);
            log.info("Admin password initialized and hashed in DB.");
        }
    }

    public boolean verify(String rawPassword) {
        if (rawPassword == null || rawPassword.isBlank()) return false;
        return settingsRepo.findById(1L)
            .map(s -> s.getAdminPasswordHash() != null
                      && bcrypt.matches(rawPassword, s.getAdminPasswordHash()))
            .orElse(false);
    }

    /** Call this to update the admin password (hashes and saves). */
    public void changePassword(String newRawPassword) {
        SiteSettings s = settingsRepo.findById(1L).orElseGet(SiteSettings::new);
        s.setAdminPasswordHash(bcrypt.encode(newRawPassword));
        settingsRepo.save(s);
        log.info("Admin password updated.");
    }
}
