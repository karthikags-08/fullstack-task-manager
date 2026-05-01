package com.taskmanager.model.dto;

import com.taskmanager.model.enums.TaskPriority;
import com.taskmanager.model.enums.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

public class TaskDTOs {

    @Data
    public static class CreateTaskRequest {
        @NotBlank(message = "Title is required")
        @Size(max = 255, message = "Title cannot exceed 255 characters")
        private String title;

        private String description;
        private TaskStatus status = TaskStatus.TODO;
        private TaskPriority priority = TaskPriority.MEDIUM;
        private LocalDateTime dueDate;
        private String tags;
        private Long assigneeId;
        private int position = 0;
    }

    @Data
    public static class UpdateTaskRequest {
        @Size(max = 255)
        private String title;

        private String description;
        private TaskStatus status;
        private TaskPriority priority;
        private LocalDateTime dueDate;
        private String tags;
        private Long assigneeId;
        private Integer position;
    }

    @Data
    public static class TaskResponse {
        private Long id;
        private String title;
        private String description;
        private TaskStatus status;
        private TaskPriority priority;
        private LocalDateTime dueDate;
        private int position;
        private String tags;
        private AuthDTOs.UserDTO owner;
        private AuthDTOs.UserDTO assignee;
        private List<CommentDTOs.CommentResponse> comments;
        private int commentCount;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    public static class MoveTaskRequest {
        private TaskStatus newStatus;
        private int newPosition;
    }

    @Data
    public static class TaskFilterRequest {
        private TaskStatus status;
        private TaskPriority priority;
        private String search;
        private Long assigneeId;
        private String sortBy = "createdAt";
        private String sortDir = "desc";
    }
}
