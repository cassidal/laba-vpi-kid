package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import ru.kid.dto.BRSRecordDTO;
import ru.kid.model.BRSRecord;
import ru.kid.repository.BRSRecordRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BRSHistoryService {
    @Autowired
    private BRSRecordRepository brsRecordRepository;

    public List<BRSRecordDTO> getUserBRSHistory(Long userId) {
        List<BRSRecord> records = brsRecordRepository.findByUserIdOrderByDateDesc(userId);
        return records.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private BRSRecordDTO toDTO(BRSRecord record) {
        return BRSRecordDTO.builder()
                .id(record.getId())
                .userId(record.getUser().getId())
                .taskId(record.getTask() != null ? record.getTask().getId() : null)
                .taskTitle(record.getTask() != null ? record.getTask().getTitle() : null)
                .date(record.getDate())
                .points(record.getPoints())
                .reason(record.getReason())
                .build();
    }
}

