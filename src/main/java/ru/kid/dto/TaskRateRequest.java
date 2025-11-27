package ru.kid.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class TaskRateRequest {
    @NotBlank
    private String resolution;
    
    private Integer pointsOverride; // Опциональная корректировка баллов
}

