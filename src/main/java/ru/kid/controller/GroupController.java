package ru.kid.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kid.dto.GroupCreateRequest;
import ru.kid.dto.GroupDTO;
import ru.kid.service.GroupService;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
@CrossOrigin(origins = "*")
@Tag(name = "Группы", description = "API для управления отделами и иерархией групп")
public class GroupController {
    @Autowired
    private GroupService groupService;

    @GetMapping
    @Operation(summary = "Получить иерархию отделов", description = "Возвращает список всех отделов/групп в системе")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Список групп успешно получен",
                    content = @Content(schema = @Schema(implementation = GroupDTO.class)))
    })
    public ResponseEntity<List<GroupDTO>> getAllGroups() {
        List<GroupDTO> groups = groupService.getAllGroups();
        return ResponseEntity.ok(groups);
    }

    @PostMapping
    @Operation(summary = "Создать новый отдел/группу", 
            description = "Создание нового отдела. Можно указать руководителя (leaderId) и родительский отдел (parentGroupId) для создания иерархической структуры")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Группа успешно создана",
                    content = @Content(schema = @Schema(implementation = GroupDTO.class))),
            @ApiResponse(responseCode = "400", description = "Неверный формат запроса или нарушение валидации"),
            @ApiResponse(responseCode = "404", description = "Руководитель или родительская группа не найдены"),
            @ApiResponse(responseCode = "409", description = "Обнаружена циклическая зависимость в иерархии групп")
    })
    public ResponseEntity<GroupDTO> createGroup(@Valid @RequestBody GroupCreateRequest request) {
        GroupDTO createdGroup = groupService.createGroup(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdGroup);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Получить детали группы", description = "Возвращает информацию о группе, включая участников и проекты")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Детали группы успешно получены",
                    content = @Content(schema = @Schema(implementation = GroupDTO.class))),
            @ApiResponse(responseCode = "404", description = "Группа не найдена")
    })
    public ResponseEntity<GroupDTO> getGroupById(@PathVariable Long id) {
        GroupDTO group = groupService.getGroupById(id);
        return ResponseEntity.ok(group);
    }

    @PostMapping("/{id}/members/{userId}")
    @Operation(summary = "Добавить участника в группу", description = "Добавляет пользователя в группу")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Участник успешно добавлен"),
            @ApiResponse(responseCode = "404", description = "Группа или пользователь не найдены"),
            @ApiResponse(responseCode = "400", description = "Пользователь уже является участником группы")
    })
    public ResponseEntity<Void> addMemberToGroup(
            @PathVariable Long id,
            @PathVariable Long userId) {
        groupService.addMemberToGroup(id, userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}/members/{userId}")
    @Operation(summary = "Удалить участника из группы", description = "Удаляет пользователя из группы")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Участник успешно удален"),
            @ApiResponse(responseCode = "404", description = "Группа или пользователь не найдены")
    })
    public ResponseEntity<Void> removeMemberFromGroup(
            @PathVariable Long id,
            @PathVariable Long userId) {
        groupService.removeMemberFromGroup(id, userId);
        return ResponseEntity.noContent().build();
    }
}

