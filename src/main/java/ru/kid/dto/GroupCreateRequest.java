package ru.kid.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class GroupCreateRequest {
    @NotBlank(message = "Название отдела обязательно")
    @Size(max = 255, message = "Название отдела не должно превышать 255 символов")
    private String name;

    private Long leaderId;

    private Long parentGroupId;
}

