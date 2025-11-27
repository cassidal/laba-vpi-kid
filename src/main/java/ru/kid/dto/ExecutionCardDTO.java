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
public class ExecutionCardDTO {
    private Long id;
    private String description;
    private String fileUrl;
    private Long taskId;
    private Long authorId;
    private String authorName;
    private LocalDateTime createDate;
}

