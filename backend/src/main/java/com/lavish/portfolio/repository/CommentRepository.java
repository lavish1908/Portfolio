package com.lavish.portfolio.repository;
import com.lavish.portfolio.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findAllByVisibleTrueOrderByCreatedAtDesc();
    List<Comment> findAllByOrderByCreatedAtDesc();

    // Same IP + same message within 30 min (bot/repeat prevention)
    boolean existsByIpAddressAndMessageAndCreatedAtAfter(String ip, String message, Instant since);

    // Same name (case-insensitive) + same message from ANY IP within 5 min
    // Prevents same person posting from different networks
    boolean existsByNameIgnoreCaseAndMessageAndCreatedAtAfter(String name, String message, Instant since);

    // Burst: count posts from same IP in last 2 minutes
    long countByIpAddressAndCreatedAtAfter(String ip, Instant since);
}
