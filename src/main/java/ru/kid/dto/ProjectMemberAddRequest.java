package ru.kid.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMemberAddRequest {
    @NotNull(message = "ID пользователя обязателен")
    private Long userId;
    
    private String role;
}

