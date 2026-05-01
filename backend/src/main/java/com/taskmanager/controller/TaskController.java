package com.taskmanager.controller;

import com.taskmanager.model.dto.CommentDTOs;
import com.taskmanager.model.dto.TaskDTOs;
import com.taskmanager.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    public ResponseEntity<TaskDTOs.TaskResponse> createTask(
            @Valid @RequestBody TaskDTOs.CreateTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.createTask(request));
    }

    @GetMapping
    public ResponseEntity<Page<TaskDTOs.TaskResponse>> getTasks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @ModelAttribute TaskDTOs.TaskFilterRequest filter) {
        return ResponseEntity.ok(taskService.getTasks(filter, page, size));
    }

    @GetMapping("/all")
    public ResponseEntity<List<TaskDTOs.TaskResponse>> getAllTasks() {
        return ResponseEntity.ok(taskService.getAllTasksGrouped());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getTaskStats() {
        return ResponseEntity.ok(taskService.getTaskStats());
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskDTOs.TaskResponse> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getTaskById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskDTOs.TaskResponse> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskDTOs.UpdateTaskRequest request) {
        return ResponseEntity.ok(taskService.updateTask(id, request));
    }

    @PatchMapping("/{id}/move")
    public ResponseEntity<TaskDTOs.TaskResponse> moveTask(
            @PathVariable Long id,
            @RequestBody TaskDTOs.MoveTaskRequest request) {
        return ResponseEntity.ok(taskService.moveTask(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTask(@PathVariable Long id) {
        taskService.deleteTask(id);
        return ResponseEntity.ok(Map.of("message", "Task deleted successfully"));
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentDTOs.CommentResponse> addComment(
            @PathVariable Long id,
            @Valid @RequestBody CommentDTOs.CreateCommentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(taskService.addComment(id, request));
    }

    @GetMapping("/{id}/comments")
    public ResponseEntity<List<CommentDTOs.CommentResponse>> getComments(@PathVariable Long id) {
        return ResponseEntity.ok(taskService.getComments(id));
    }
}
