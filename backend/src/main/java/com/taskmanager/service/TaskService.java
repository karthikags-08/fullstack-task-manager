package com.taskmanager.service;

import com.taskmanager.model.dto.CommentDTOs;
import com.taskmanager.model.dto.TaskDTOs;
import com.taskmanager.model.dto.WebSocketMessage;
import com.taskmanager.model.entity.Comment;
import com.taskmanager.model.entity.Task;
import com.taskmanager.model.entity.User;
import com.taskmanager.repository.CommentRepository;
import com.taskmanager.repository.TaskRepository;
import com.taskmanager.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final AuthService authService;
    private final WebSocketService webSocketService;

    @Transactional
    public TaskDTOs.TaskResponse createTask(TaskDTOs.CreateTaskRequest request) {

        User currentUser = requireUser(authService.getCurrentUser());

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new IllegalArgumentException("Assignee not found"));
        }

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .status(request.getStatus())
                .priority(request.getPriority())
                .dueDate(request.getDueDate())
                .tags(request.getTags())
                .position(request.getPosition())
                .owner(currentUser)
                .assignee(assignee)
                .build();

        task = taskRepository.save(task);

        TaskDTOs.TaskResponse response = mapToTaskResponse(task);

        webSocketService.broadcastTaskEvent(
                WebSocketMessage.EventType.TASK_CREATED,
                response,
                currentUser.getUsername()
        );

        return response;
    }

    @Transactional(readOnly = true)
    public Page<TaskDTOs.TaskResponse> getTasks(TaskDTOs.TaskFilterRequest filter, int page, int size) {

        User currentUser = requireUser(authService.getCurrentUser());

        Sort sort = Sort.by(
                "asc".equalsIgnoreCase(filter.getSortDir()) ? Sort.Direction.ASC : Sort.Direction.DESC,
                filter.getSortBy()
        );

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Task> tasks = taskRepository.findByOwnerIdWithFilters(
                currentUser.getId(),
                filter.getStatus(),
                filter.getPriority(),
                filter.getSearch(),
                pageable
        );

        return tasks.map(this::mapToTaskResponse);
    }

    @Transactional(readOnly = true)
    public List<TaskDTOs.TaskResponse> getAllTasksGrouped() {

        User currentUser = requireUser(authService.getCurrentUser());

        return taskRepository.findByOwnerIdOrderByPositionAsc(currentUser.getId())
                .stream()
                .map(this::mapToTaskResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TaskDTOs.TaskResponse getTaskById(Long id) {
        return mapToTaskResponse(findTaskAndVerifyOwnership(id));
    }

    @Transactional
    public TaskDTOs.TaskResponse updateTask(Long id, TaskDTOs.UpdateTaskRequest request) {

        User currentUser = requireUser(authService.getCurrentUser());
        Task task = findTaskAndVerifyOwnership(id);

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        if (request.getTags() != null) task.setTags(request.getTags());
        if (request.getPosition() != null) task.setPosition(request.getPosition());

        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new IllegalArgumentException("Assignee not found"));
            task.setAssignee(assignee);
        }

        task = taskRepository.save(task);

        TaskDTOs.TaskResponse response = mapToTaskResponse(task);

        webSocketService.broadcastTaskEvent(
                WebSocketMessage.EventType.TASK_UPDATED,
                response,
                currentUser.getUsername()
        );

        return response;
    }

    @Transactional
    public TaskDTOs.TaskResponse moveTask(Long id, TaskDTOs.MoveTaskRequest request) {

        User currentUser = requireUser(authService.getCurrentUser());
        Task task = findTaskAndVerifyOwnership(id);

        task.setStatus(request.getNewStatus());
        task.setPosition(request.getNewPosition());

        task = taskRepository.save(task);

        TaskDTOs.TaskResponse response = mapToTaskResponse(task);

        webSocketService.broadcastTaskEvent(
                WebSocketMessage.EventType.TASK_MOVED,
                response,
                currentUser.getUsername()
        );

        return response;
    }

    @Transactional
    public void deleteTask(Long id) {

        User currentUser = requireUser(authService.getCurrentUser());
        Task task = findTaskAndVerifyOwnership(id);

        taskRepository.delete(task);

        webSocketService.broadcastTaskEvent(
                WebSocketMessage.EventType.TASK_DELETED,
                Map.of("id", id),
                currentUser.getUsername()
        );
    }

    @Transactional
    public CommentDTOs.CommentResponse addComment(Long taskId, CommentDTOs.CreateCommentRequest request) {

        User currentUser = requireUser(authService.getCurrentUser());
        Task task = findTaskAndVerifyOwnership(taskId);

        Comment comment = Comment.builder()
                .content(request.getContent())
                .task(task)
                .author(currentUser)
                .build();

        comment = commentRepository.save(comment);

        CommentDTOs.CommentResponse response = mapToCommentResponse(comment);

        webSocketService.broadcastTaskEvent(
                WebSocketMessage.EventType.COMMENT_ADDED,
                response,
                currentUser.getUsername()
        );

        return response;
    }

    @Transactional(readOnly = true)
    public List<CommentDTOs.CommentResponse> getComments(Long taskId) {

        findTaskAndVerifyOwnership(taskId);

        return commentRepository.findByTaskIdOrderByCreatedAtAsc(taskId)
                .stream()
                .map(this::mapToCommentResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Map<String, Long> getTaskStats() {

        User currentUser = requireUser(authService.getCurrentUser());
        Long ownerId = currentUser.getId();

        return Map.of(
                "todo", taskRepository.countByOwnerIdAndStatus(ownerId, com.taskmanager.model.enums.TaskStatus.TODO),
                "inProgress", taskRepository.countByOwnerIdAndStatus(ownerId, com.taskmanager.model.enums.TaskStatus.IN_PROGRESS),
                "inReview", taskRepository.countByOwnerIdAndStatus(ownerId, com.taskmanager.model.enums.TaskStatus.IN_REVIEW),
                "done", taskRepository.countByOwnerIdAndStatus(ownerId, com.taskmanager.model.enums.TaskStatus.DONE),
                "overdue", taskRepository.countOverdueByOwnerId(ownerId)
        );
    }

    // ✅ FIXED SAFE METHOD
    private Task findTaskAndVerifyOwnership(Long taskId) {

        User currentUser = requireUser(authService.getCurrentUser());

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new jakarta.persistence.EntityNotFoundException("Task not found: " + taskId));

        if (!task.getOwner().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("No permission");
        }

        return task;
    }

    // ✅ NULL SAFETY HELPER (removes warnings)
    private User requireUser(User user) {
        if (user == null) {
            throw new RuntimeException("User not authenticated");
        }
        return user;
    }

    public TaskDTOs.TaskResponse mapToTaskResponse(Task task) {

        TaskDTOs.TaskResponse response = new TaskDTOs.TaskResponse();

        response.setId(task.getId());
        response.setTitle(task.getTitle());
        response.setDescription(task.getDescription());
        response.setStatus(task.getStatus());
        response.setPriority(task.getPriority());
        response.setDueDate(task.getDueDate());
        response.setPosition(task.getPosition());
        response.setTags(task.getTags());
        response.setCreatedAt(task.getCreatedAt());
        response.setUpdatedAt(task.getUpdatedAt());

        response.setOwner(authService.mapToUserDTO(task.getOwner()));

        if (task.getAssignee() != null) {
            response.setAssignee(authService.mapToUserDTO(task.getAssignee()));
        }

        response.setCommentCount((int) commentRepository.countByTaskId(task.getId()));

        return response;
    }

    private CommentDTOs.CommentResponse mapToCommentResponse(Comment comment) {

        CommentDTOs.CommentResponse response = new CommentDTOs.CommentResponse();

        response.setId(comment.getId());
        response.setContent(comment.getContent());
        response.setAuthor(authService.mapToUserDTO(comment.getAuthor()));
        response.setTaskId(comment.getTask().getId());
        response.setCreatedAt(comment.getCreatedAt());
        response.setUpdatedAt(comment.getUpdatedAt());

        return response;
    }
}