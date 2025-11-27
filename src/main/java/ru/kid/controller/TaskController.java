package ru.kid.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kid.dto.*;
import ru.kid.service.BRSRateService;
import ru.kid.service.TaskService;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class TaskController {
    @Autowired
    private TaskService taskService;

    @Autowired
    private BRSRateService brsRateService;

    @GetMapping
    public ResponseEntity<List<TaskDTO>> getTasks(
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) Long assigneeId,
            @RequestParam(required = false) String status) {
        List<TaskDTO> tasks = taskService.getTasks(projectId, assigneeId, status);
        return ResponseEntity.ok(tasks);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskDTO> getTaskById(@PathVariable Long id) {
        TaskDTO task = taskService.getTaskById(id);
        return ResponseEntity.ok(task);
    }

    @PostMapping
    public ResponseEntity<TaskDTO> createTask(@Valid @RequestBody TaskDTO taskDTO) {
        TaskDTO createdTask = taskService.createTask(taskDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdTask);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<TaskDTO> updateTaskStatus(
            @PathVariable Long id,
            @Valid @RequestBody TaskStatusUpdateRequest request) {
        TaskDTO updatedTask = taskService.updateTaskStatus(id, request);
        return ResponseEntity.ok(updatedTask);
    }

    @GetMapping("/{id}/execution-cards")
    public ResponseEntity<List<ExecutionCardDTO>> getExecutionCards(@PathVariable Long id) {
        List<ExecutionCardDTO> cards = taskService.getExecutionCards(id);
        return ResponseEntity.ok(cards);
    }

    @PostMapping("/{id}/execution-cards")
    public ResponseEntity<ExecutionCardDTO> addExecutionCard(
            @PathVariable Long id,
            @Valid @RequestBody ExecutionCardCreateRequest request) {
        ExecutionCardDTO executionCard = taskService.addExecutionCard(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(executionCard);
    }

    @PostMapping("/{id}/rate")
    public ResponseEntity<?> rateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskRateRequest request) {
        brsRateService.rateTask(id, request);
        return ResponseEntity.ok().build();
    }
}

