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
        c.setName(name);
        c.setMessage(message);
        c.setIpAddress(ip);
        return CommentDto.from(commentRepository.save(c));
    }

    public boolean isDuplicateRecent(String ip, String message) {
        Instant tenMinutesAgo = Instant.now().minusSeconds(600);
        return commentRepository.existsByIpAddressAndMessageAndCreatedAtAfter(ip, message, tenMinutesAgo);
    }

    public void deleteComment(Long id) {
        commentRepository.deleteById(id);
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
