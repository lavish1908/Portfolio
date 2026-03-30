package com.lavish.portfolio.service;
import com.lavish.portfolio.model.Like;
import com.lavish.portfolio.repository.LikeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service @RequiredArgsConstructor
public class LikeService {

    private final LikeRepository likeRepository;

    public long getCount() {
        return likeRepository.countBy();
    }

    /**
     * Toggle: if visitor already liked, remove it (unlike). Otherwise add like.
     * Returns new count.
     */
    public long toggle(String visitorKey) {
        if (likeRepository.existsByVisitorKey(visitorKey)) {
            likeRepository.findAll().stream()
                    .filter(l -> l.getVisitorKey().equals(visitorKey))
                    .findFirst()
                    .ifPresent(l -> likeRepository.deleteById(l.getId()));
        } else {
            Like like = new Like();
            like.setVisitorKey(visitorKey);
            likeRepository.save(like);
        }
        return likeRepository.countBy();
    }

    public boolean hasLiked(String visitorKey) {
        return likeRepository.existsByVisitorKey(visitorKey);
    }
}
