package com.lavish.portfolio.repository;
import com.lavish.portfolio.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findAllByVisibleTrueOrderByCreatedAtDesc();
    List<Comment> findAllByOrderByCreatedAtDesc();
    boolean existsByIpAddressAndMessageAndCreatedAtAfter(String ip, String message, Instant since);
}
