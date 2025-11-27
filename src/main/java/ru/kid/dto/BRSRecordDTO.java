package ru.kid.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BRSRecordDTO {
    private Long id;
    private Long userId;
    private Long taskId;
    private String taskTitle;
    private LocalDateTime date;
    private Integer points;
    private String reason;
}

