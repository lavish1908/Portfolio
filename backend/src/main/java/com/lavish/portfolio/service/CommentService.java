package com.lavish.portfolio.service;
import com.lavish.portfolio.dto.CommentDto;
import com.lavish.portfolio.model.Comment;
import com.lavish.portfolio.model.SiteSettings;
import com.lavish.portfolio.repository.CommentRepository;
import com.lavish.portfolio.repository.SiteSettingsRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@Service @RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final SiteSettingsRepository siteSettingsRepository;

    @PostConstruct
    public void seedSettings() {
        siteSettingsRepository.findById(1L).orElseGet(() -> {
            SiteSettings s = new SiteSettings();
            return siteSettingsRepository.save(s);
        });
    }

    public List<CommentDto> getVisibleComments() {
        return commentRepository.findAllByVisibleTrueOrderByCreatedAtDesc()
                .stream().map(CommentDto::from).collect(Collectors.toList());
    }

    public List<CommentDto> getAllCommentsForAdmin() {
        return commentRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(CommentDto::from).collect(Collectors.toList());
    }

    public CommentDto addComment(String name, String message, String ip) {
        Comment c = new Comment();
        c.setName(name.trim());
        c.setMessage(message.trim());
        c.setIpAddress(ip);
        c.setVisible(true);
        return CommentDto.from(commentRepository.save(c));
    }

    /**
     * Multi-signal duplicate detection — avoids blocking different real users.
     * Check 1: Same IP + same message within 30 min (same person / bot)
     * Check 2: Same name + same message from ANY IP within 5 min (same person, different network)
     * Check 3: Burst — more than 3 posts from same IP in 2 minutes
     */
    public boolean isDuplicateRecent(String ip, String name, String message) {
        Instant thirtyMinAgo = Instant.now().minusSeconds(1800);
        Instant fiveMinAgo   = Instant.now().minusSeconds(300);
        Instant twoMinAgo    = Instant.now().minusSeconds(120);

        if (commentRepository.existsByIpAddressAndMessageAndCreatedAtAfter(ip, message.trim(), thirtyMinAgo))
            return true;
        if (commentRepository.existsByNameIgnoreCaseAndMessageAndCreatedAtAfter(name.trim(), message.trim(), fiveMinAgo))
            return true;
        if (commentRepository.countByIpAddressAndCreatedAtAfter(ip, twoMinAgo) >= 3)
            return true;
        return false;
    }

    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
    }

    /** Toggle visibility — comment stays in DB, just hidden from public feed */
    public boolean toggleCommentVisibility(Long id) {
        Comment c = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found: " + id));
        c.setVisible(!c.isVisible());
        commentRepository.save(c);
        return c.isVisible();
    }

    public boolean isCommentsEnabled() {
        return siteSettingsRepository.findById(1L)
                .map(SiteSettings::isCommentsEnabled).orElse(true);
    }

    public boolean toggleCommentsEnabled() {
        SiteSettings s = siteSettingsRepository.findById(1L).orElseGet(SiteSettings::new);
        s.setCommentsEnabled(!s.isCommentsEnabled());
        siteSettingsRepository.save(s);
        return s.isCommentsEnabled();
    }
}
