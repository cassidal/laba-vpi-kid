package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.ProjectDTO;
import ru.kid.dto.ProjectMemberAddRequest;
import ru.kid.dto.ProjectMemberDTO;
import ru.kid.dto.UserDTO;
import ru.kid.mapper.ProjectMapper;
import ru.kid.mapper.UserMapper;
import ru.kid.model.Group;
import ru.kid.model.Project;
import ru.kid.model.User;
import ru.kid.model.UserProject;
import ru.kid.repository.GroupRepository;
import ru.kid.repository.ProjectRepository;
import ru.kid.repository.UserProjectRepository;
import ru.kid.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProjectService {
    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMapper projectMapper;

    @Autowired
    private UserService userService;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private UserProjectRepository userProjectRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserMapper userMapper;

    public List<ProjectDTO> getUserProjects() {
        User currentUser = userService.getCurrentUserEntity();
        List<Project> projects = projectRepository.findByAuthorIdOrUserProjectUserId(currentUser.getId());
        return projects.stream()
                .map(projectMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public ProjectDTO createProject(ProjectDTO projectDTO) {
        User currentUser = userService.getCurrentUserEntity();
        
        Project.ProjectBuilder projectBuilder = Project.builder()
                .name(projectDTO.getName())
                .description(projectDTO.getDescription())
                .deadline(projectDTO.getDeadline())
                .author(currentUser);

        // Устанавливаем группу, если указана
        if (projectDTO.getGroupId() != null) {
            Group group = groupRepository.findById(projectDTO.getGroupId())
                    .orElseThrow(() -> new RuntimeException("Группа с ID " + projectDTO.getGroupId() + " не найдена"));
            projectBuilder.group(group);
        }

        Project project = projectRepository.save(projectBuilder.build());
        return projectMapper.toDTO(project);
    }

    @Transactional
    public ProjectDTO updateProject(Long id, ProjectDTO projectDTO) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        project.setName(projectDTO.getName());
        project.setDescription(projectDTO.getDescription());
        project.setDeadline(projectDTO.getDeadline());

        project = projectRepository.save(project);
        return projectMapper.toDTO(project);
    }

    public List<UserDTO> getProjectMembers(Long projectId) {
        List<UserProject> userProjects = userProjectRepository.findByProjectId(projectId);
        return userProjects.stream()
                .map(up -> userMapper.toDTO(up.getUser()))
                .collect(Collectors.toList());
    }

    @Transactional
    public ProjectMemberDTO addProjectMember(Long projectId, ProjectMemberAddRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Проект с ID " + projectId + " не найден"));

        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("Пользователь с ID " + request.getUserId() + " не найден"));

        // Проверяем, не добавлен ли уже пользователь в проект
        if (userProjectRepository.existsByUserIdAndProjectId(request.getUserId(), projectId)) {
            throw new RuntimeException("Пользователь уже является участником проекта");
        }

        UserProject userProject = UserProject.builder()
                .user(user)
                .project(project)
                .role(request.getRole())
                .build();

        userProject = userProjectRepository.save(userProject);

        return ProjectMemberDTO.builder()
                .userId(userProject.getUser().getId())
                .projectId(userProject.getProject().getId())
                .role(userProject.getRole())
                .build();
    }

    @Transactional
    public void removeProjectMember(Long projectId, Long userId) {
        UserProject userProject = userProjectRepository.findByProjectId(projectId).stream()
                .filter(up -> up.getUser().getId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Пользователь не является участником проекта"));

        userProjectRepository.delete(userProject);
    }
}

