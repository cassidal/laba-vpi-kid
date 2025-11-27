package ru.kid.mapper;

import org.springframework.stereotype.Component;
import ru.kid.dto.TaskDTO;
import ru.kid.model.Task;

import java.util.List;
import java.util.stream.Collectors;

@Component
public class TaskMapper {
    public TaskDTO toDTO(Task task) {
        if (task == null) {
            return null;
        }
        List<Long> assigneeIds = task.getAssignedUsers().stream()
                .map(u -> u.getId())
                .collect(Collectors.toList());
        
        List<String> assigneeNames = task.getAssignedUsers().stream()
                .map(u -> u.getFullName())
                .collect(Collectors.toList());

        return TaskDTO.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .status(task.getStatus() != null ? task.getStatus().name() : null)
                .resolution(task.getResolution() != null ? task.getResolution().name() : null)
                .priority(task.getPriority() != null ? task.getPriority().name() : null)
                .deadline(task.getDeadline())
                .brsValue(task.getBrsValue())
                .projectId(task.getProject() != null ? task.getProject().getId() : null)
                .projectName(task.getProject() != null ? task.getProject().getName() : null)
                .authorId(task.getAuthor() != null ? task.getAuthor().getId() : null)
                .authorName(task.getAuthor() != null ? task.getAuthor().getFullName() : null)
                .assigneeIds(assigneeIds)
                .assigneeNames(assigneeNames)
                .build();
    }
}

