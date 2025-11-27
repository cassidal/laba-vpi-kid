package ru.kid.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.kid.model.BRSRecord;
import java.util.List;

@Repository
public interface BRSRecordRepository extends JpaRepository<BRSRecord, Long> {
    List<BRSRecord> findByUserId(Long userId);
    List<BRSRecord> findByUserIdOrderByDateDesc(Long userId);
    List<BRSRecord> findByTaskId(Long taskId);
}

