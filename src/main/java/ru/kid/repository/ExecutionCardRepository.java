package ru.kid.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.kid.model.ExecutionCard;
import java.util.List;

@Repository
public interface ExecutionCardRepository extends JpaRepository<ExecutionCard, Long> {
    List<ExecutionCard> findByTaskId(Long taskId);
    List<ExecutionCard> findByAuthorId(Long authorId);
}

