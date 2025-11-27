package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.ExecutionCardCreateRequest;
import ru.kid.dto.ExecutionCardDTO;
import ru.kid.dto.TaskDTO;
import ru.kid.dto.TaskStatusUpdateRequest;
import ru.kid.mapper.TaskMapper;
import ru.kid.model.*;
import ru.kid.repository.BRSRecordRepository;
import ru.kid.repository.ExecutionCardRepository;
import ru.kid.repository.ProjectRepository;
import ru.kid.repository.TaskRepository;
import ru.kid.repository.UserRepository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class TaskService {
    @Autowired
    private TaskRepository taskRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ExecutionCardRepository executionCardRepository;

    @Autowired
    private BRSRecordRepository brsRecordRepository;

    @Autowired
    private TaskMapper taskMapper;

    @Autowired
    private UserService userService;

    public List<TaskDTO> getTasks(Long projectId, Long assigneeId, String status) {
        List<Task> tasks;

        if (assigneeId != null) {
            User currentUser = userService.getCurrentUserEntity();
            if (assigneeId.equals(currentUser.getId()) || assigneeId == -1) {
                assigneeId = currentUser.getId();
            }
            tasks = taskRepository.findByAssignedUserId(assigneeId);
        } else if (projectId != null) {
            tasks = taskRepository.findByProjectId(projectId);
        } else {
            tasks = taskRepository.findAll();
        }

        if (status != null) {
            TaskStatus taskStatus = TaskStatus.valueOf(status);
            tasks = tasks.stream()
                    .filter(t -> t.getStatus() == taskStatus)
                    .collect(Collectors.toList());
        }

        return tasks.stream()
                .map(taskMapper::toDTO)
                .collect(Collectors.toList());
    }

    public TaskDTO getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return taskMapper.toDTO(task);
    }

    @Transactional
    public TaskDTO createTask(TaskDTO taskDTO) {
        User currentUser = userService.getCurrentUserEntity();

        Task task = Task.builder()
                .title(taskDTO.getTitle())
                .description(taskDTO.getDescription())
                .status(TaskStatus.NEW)
                .priority(TaskPriority.valueOf(taskDTO.getPriority()))
                .deadline(taskDTO.getDeadline())
                .brsValue(taskDTO.getBrsValue())
                .author(currentUser)
                .build();

        if (taskDTO.getProjectId() != null) {
            Project project = projectRepository.findById(taskDTO.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Project not found"));
            task.setProject(project);
        }

        if (taskDTO.getAssigneeIds() != null && !taskDTO.getAssigneeIds().isEmpty()) {
            Set<User> assignees = taskDTO.getAssigneeIds().stream()
                    .map(userId -> userRepository.findById(userId)
                            .orElseThrow(() -> new RuntimeException("User not found: " + userId)))
                    .collect(Collectors.toSet());
            task.setAssignedUsers(assignees);
        }

        task = taskRepository.save(task);
        return taskMapper.toDTO(task);
    }

    @Transactional
    public TaskDTO updateTaskStatus(Long id, TaskStatusUpdateRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        TaskStatus newStatus = TaskStatus.valueOf(request.getStatus());
        task.setStatus(newStatus);

        if (newStatus == TaskStatus.CLOSED) {
            task.setClosedAt(LocalDateTime.now());
            if (request.getResolution() != null && !request.getResolution().isEmpty()) {
                task.setResolution(TaskResolution.valueOf(request.getResolution()));
                
                // Начисляем BRS исполнителям при закрытии задачи с resolution
                // Используем существующую задачу, чтобы избежать повторной загрузки
                TaskResolution resolution = TaskResolution.valueOf(request.getResolution());
                
                // Рассчитываем баллы для каждого исполнителя
                for (User assignee : task.getAssignedUsers()) {
                    int points = calculateBrsPoints(task, resolution);
                    
                    // Создаем запись в истории БРС
                    BRSRecord record = BRSRecord.builder()
                            .user(assignee)
                            .task(task)
                            .date(LocalDateTime.now())
                            .points(points)
                            .reason(buildBrsReason(task, resolution))
                            .build();
                    // Сохраняем через репозиторий
                    brsRecordRepository.save(record);
                    
                    // Обновляем текущий счет БРС пользователя
                    int currentBrs = assignee.getBrs() != null ? assignee.getBrs() : 0;
                    assignee.setBrs(currentBrs + points);
                    userRepository.save(assignee);
                }
            }
        }

        task = taskRepository.save(task);
        return taskMapper.toDTO(task);
    }

    private int calculateBrsPoints(Task task, TaskResolution resolution) {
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
                // Выполнено не в срок - половина баллов
                return Math.max(basePoints / 2, 0);

            case NOT_COMPLETED:
                // Не выполнено - 0 баллов
                return 0;

            default:
                return 0;
        }
    }

    private String buildBrsReason(Task task, TaskResolution resolution) {
        StringBuilder reason = new StringBuilder();
        reason.append("Задача: ").append(task.getTitle());
        reason.append(", Результат: ").append(resolution.name());
        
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

    @Transactional
    public ExecutionCardDTO addExecutionCard(Long taskId, ExecutionCardCreateRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        
        User currentUser = userService.getCurrentUserEntity();

        ExecutionCard executionCard = ExecutionCard.builder()
                .description(request.getDescription())
                .fileUrl(request.getFileUrl())
                .task(task)
                .author(currentUser)
                .build();

        executionCard = executionCardRepository.save(executionCard);
        
        return ExecutionCardDTO.builder()
                .id(executionCard.getId())
                .description(executionCard.getDescription())
                .fileUrl(executionCard.getFileUrl())
                .taskId(executionCard.getTask().getId())
                .authorId(executionCard.getAuthor().getId())
                .authorName(executionCard.getAuthor().getFullName())
                .createDate(executionCard.getCreatedAt())
                .build();
    }

    public List<ExecutionCardDTO> getExecutionCards(Long taskId) {
        List<ExecutionCard> cards = executionCardRepository.findByTaskId(taskId);
        return cards.stream()
                .map(card -> ExecutionCardDTO.builder()
                        .id(card.getId())
                        .description(card.getDescription())
                        .fileUrl(card.getFileUrl())
                        .taskId(card.getTask().getId())
                        .authorId(card.getAuthor().getId())
                        .authorName(card.getAuthor().getFullName())
                        .createDate(card.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }
}

