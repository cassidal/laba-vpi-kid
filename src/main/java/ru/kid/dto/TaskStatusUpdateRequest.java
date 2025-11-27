package ru.kid.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TaskStatusUpdateRequest {
    @NotBlank
    private String status;
    
    private String resolution; // Опционально, для закрытых задач
}

