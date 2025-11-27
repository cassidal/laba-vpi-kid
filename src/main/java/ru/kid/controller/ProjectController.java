package ru.kid.controller;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import ru.kid.dto.ProjectDTO;
import ru.kid.dto.ProjectMemberAddRequest;
import ru.kid.dto.ProjectMemberDTO;
import ru.kid.dto.UserDTO;
import ru.kid.service.ProjectService;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "*")
public class ProjectController {
    @Autowired
    private ProjectService projectService;

    @GetMapping
    public ResponseEntity<List<ProjectDTO>> getUserProjects() {
        List<ProjectDTO> projects = projectService.getUserProjects();
        return ResponseEntity.ok(projects);
    }

    @PostMapping
    public ResponseEntity<ProjectDTO> createProject(@Valid @RequestBody ProjectDTO projectDTO) {
        ProjectDTO createdProject = projectService.createProject(projectDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProject);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDTO> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectDTO projectDTO) {
        ProjectDTO updatedProject = projectService.updateProject(id, projectDTO);
        return ResponseEntity.ok(updatedProject);
    }

    @GetMapping("/{id}/members")
    public ResponseEntity<List<UserDTO>> getProjectMembers(@PathVariable Long id) {
        List<UserDTO> members = projectService.getProjectMembers(id);
        return ResponseEntity.ok(members);
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<ProjectMemberDTO> addProjectMember(
            @PathVariable Long id,
            @Valid @RequestBody ProjectMemberAddRequest request) {
        ProjectMemberDTO member = projectService.addProjectMember(id, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(member);
    }

    @DeleteMapping("/{id}/members/{userId}")
    public ResponseEntity<Void> removeProjectMember(
            @PathVariable Long id,
            @PathVariable Long userId) {
        projectService.removeProjectMember(id, userId);
        return ResponseEntity.noContent().build();
    }
}

