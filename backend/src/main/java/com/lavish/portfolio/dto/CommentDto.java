package com.lavish.portfolio.dto;
import com.lavish.portfolio.model.Comment;
import lombok.Data;
import java.time.Instant;

@Data
public class CommentDto {
    private Long id;
    private String name;
    private String message;
    private boolean visible;
    private Instant createdAt;

    public static CommentDto from(Comment c) {
        CommentDto d = new CommentDto();
        d.setId(c.getId());
        d.setName(c.getName());
        d.setMessage(c.getMessage());
        d.setVisible(c.isVisible());
        d.setCreatedAt(c.getCreatedAt());
        return d;
    }
}
