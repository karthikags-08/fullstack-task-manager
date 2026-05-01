package com.taskmanager.model.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebSocketMessage {
    public enum EventType {
        TASK_CREATED, TASK_UPDATED, TASK_DELETED, TASK_MOVED,
        COMMENT_ADDED, USER_JOINED, USER_LEFT, NOTIFICATION
    }

    private EventType type;
    private Object payload;
    private String sender;

    @Builder.Default
    private LocalDateTime timestamp = LocalDateTime.now();
}
