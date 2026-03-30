package com.lavish.portfolio.repository;
import com.lavish.portfolio.model.Like;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LikeRepository extends JpaRepository<Like, Long> {
    boolean existsByVisitorKey(String visitorKey);
    long countBy();
}
