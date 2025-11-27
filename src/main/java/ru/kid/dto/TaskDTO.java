package ru.kid.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaskDTO {
    private Long id;
    private String title;
    private String description;
    private String status;
    private String resolution;
    private String priority;
    private LocalDate deadline;
    private Integer brsValue;
    private Long projectId;
    private String projectName;
    private Long authorId;
    private String authorName;
    private List<Long> assigneeIds;
    private List<String> assigneeNames;
}

