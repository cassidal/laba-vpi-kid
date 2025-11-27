package ru.kid.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import ru.kid.model.Project;
import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByAuthorId(Long authorId);
    
    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN UserProject up ON p.id = up.project.id " +
           "WHERE p.author.id = :userId OR up.user.id = :userId")
    List<Project> findByAuthorIdOrUserProjectUserId(@Param("userId") Long userId);
    
    List<Project> findByGroupId(Long groupId);
}

