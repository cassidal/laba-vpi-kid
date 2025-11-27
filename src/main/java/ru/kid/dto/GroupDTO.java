package ru.kid.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupDTO {
    private Long id;
    private String name;
    private Long leaderId;
    private String leaderName;
    private Long parentGroupId;
    private java.util.List<ProjectDTO> projects;
    private java.util.List<UserDTO> members;
}

