package com.taskmanager.model.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDateTime;

public class CommentDTOs {

    @Data
    public static class CreateCommentRequest {
        @NotBlank(message = "Comment content is required")
        private String content;
    }

    @Data
    public static class CommentResponse {
        private Long id;
        private String content;
        private AuthDTOs.UserDTO author;
        private Long taskId;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
