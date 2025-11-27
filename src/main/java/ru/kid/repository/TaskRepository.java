package ru.kid.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.kid.model.Task;
import ru.kid.model.TaskStatus;
import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByProjectId(Long projectId);
    
    @Query("SELECT t FROM Task t JOIN t.assignedUsers u WHERE u.id = :userId")
    List<Task> findByAssignedUserId(@Param("userId") Long userId);
    
    @Query("SELECT t FROM Task t JOIN t.assignedGroups g WHERE g.id = :groupId")
    List<Task> findByAssignedGroupId(@Param("groupId") Long groupId);
    
    @Query("SELECT t FROM Task t WHERE t.status = :status")
    List<Task> findByStatus(@Param("status") TaskStatus status);
    
    @Query("SELECT t FROM Task t WHERE t.project.id = :projectId AND t.status = :status")
    List<Task> findByProjectIdAndStatus(@Param("projectId") Long projectId, @Param("status") TaskStatus status);
    
    @Query("SELECT t FROM Task t JOIN t.assignedUsers u WHERE u.id = :userId AND t.status = :status")
    List<Task> findByAssignedUserIdAndStatus(@Param("userId") Long userId, @Param("status") TaskStatus status);
}

