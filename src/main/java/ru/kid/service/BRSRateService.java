package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.TaskRateRequest;
import ru.kid.model.*;
import ru.kid.repository.BRSRecordRepository;
import ru.kid.repository.TaskRepository;
import ru.kid.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class BRSRateService {
    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BRSRecordRepository brsRecordRepository;

    @Transactional
    public void rateTask(Long taskId, TaskRateRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        TaskResolution resolution = TaskResolution.valueOf(request.getResolution());
        task.setResolution(resolution);
        task.setStatus(TaskStatus.CLOSED);
        if (task.getClosedAt() == null) {
            task.setClosedAt(LocalDateTime.now());
        }

        // Рассчитываем баллы для каждого исполнителя
        for (User assignee : task.getAssignedUsers()) {
            int points = calculatePoints(task, resolution, request.getPointsOverride());
            
            // Создаем запись в истории БРС
            BRSRecord record = BRSRecord.builder()
                    .user(assignee)
                    .task(task)
                    .date(LocalDateTime.now())
                    .points(points)
                    .reason(buildReason(task, resolution))
                    .build();
            brsRecordRepository.save(record);

            // Обновляем текущий счет БРС пользователя
            int currentBrs = assignee.getBrs() != null ? assignee.getBrs() : 0;
            assignee.setBrs(currentBrs + points);
            userRepository.save(assignee);
        }

        taskRepository.save(task);
    }

    private int calculatePoints(Task task, TaskResolution resolution, Integer pointsOverride) {
        if (pointsOverride != null) {
            return pointsOverride;
        }

        int basePoints = task.getBrsValue() != null ? task.getBrsValue() : 0;

        switch (resolution) {
            case COMPLETED:
                // Проверяем, соблюден ли дедлайн
                if (task.getDeadline() != null && task.getClosedAt() != null) {
                    LocalDate closedDate = task.getClosedAt().toLocalDate();
                    if (closedDate.isAfter(task.getDeadline())) {
                        // Выполнено, но с опозданием - начисляем половину баллов
                        return basePoints / 2;
                    }
                }
                return basePoints;

            case COMPLETED_LATE:
                // Выполнено не в срок - половина баллов или штраф
                return Math.max(basePoints / 2, 0);

            case NOT_COMPLETED:
                // Не выполнено - штраф или 0
                return 0;

            default:
                return 0;
        }
    }

    private String buildReason(Task task, TaskResolution resolution) {
        StringBuilder reason = new StringBuilder();
        reason.append("Задача: ").append(task.getTitle());
        reason.append(", Результат: ").append(resolution.getDescription());
        
        if (task.getDeadline() != null && task.getClosedAt() != null) {
            LocalDate closedDate = task.getClosedAt().toLocalDate();
            if (closedDate.isAfter(task.getDeadline())) {
                reason.append(", Просрочено на ").append(
                    java.time.temporal.ChronoUnit.DAYS.between(task.getDeadline(), closedDate)
                ).append(" дней");
            }
        }
        
        return reason.toString();
    }
}

