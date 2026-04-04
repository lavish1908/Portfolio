package com.lavish.portfolio.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Generic WebSocket broadcast envelope */
@Data @AllArgsConstructor @NoArgsConstructor
public class WsMessage<T> {
    private String type;   // LIKE_COUNT | NEW_COMMENT | DELETE_COMMENT | COMMENTS_TOGGLE
    private T payload;
}
