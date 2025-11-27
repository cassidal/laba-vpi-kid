package ru.kid.mapper;

import org.springframework.stereotype.Component;
import ru.kid.dto.ProjectDTO;
import ru.kid.model.Project;

@Component
public class ProjectMapper {
    public ProjectDTO toDTO(Project project) {
        if (project == null) {
            return null;
        }
        return ProjectDTO.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .deadline(project.getDeadline())
                .authorId(project.getAuthor() != null ? project.getAuthor().getId() : null)
                .authorName(project.getAuthor() != null ? project.getAuthor().getFullName() : null)
                .groupId(project.getGroup() != null ? project.getGroup().getId() : null)
                .groupName(project.getGroup() != null ? project.getGroup().getName() : null)
                .build();
    }
}

