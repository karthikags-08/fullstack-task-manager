package com.taskmanager.repository;

import com.taskmanager.model.entity.Task;
import com.taskmanager.model.enums.TaskPriority;
import com.taskmanager.model.enums.TaskStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByOwnerIdOrderByPositionAsc(Long ownerId);

    Page<Task> findByOwnerId(Long ownerId, Pageable pageable);

    @Query("SELECT t FROM Task t WHERE t.owner.id = :ownerId " +
           "AND (:status IS NULL OR t.status = :status) " +
           "AND (:priority IS NULL OR t.priority = :priority) " +
           "AND (:search IS NULL OR LOWER(t.title) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(t.description) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Task> findByOwnerIdWithFilters(
            @Param("ownerId") Long ownerId,
            @Param("status") TaskStatus status,
            @Param("priority") TaskPriority priority,
            @Param("search") String search,
            Pageable pageable
    );

    List<Task> findByOwnerIdAndStatusOrderByPositionAsc(Long ownerId, TaskStatus status);

    long countByOwnerIdAndStatus(Long ownerId, TaskStatus status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.owner.id = :ownerId AND t.dueDate < CURRENT_TIMESTAMP AND t.status != 'DONE'")
    long countOverdueByOwnerId(@Param("ownerId") Long ownerId);
}
