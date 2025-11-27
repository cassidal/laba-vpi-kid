package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.GroupCreateRequest;
import ru.kid.dto.GroupDTO;
import ru.kid.dto.ProjectDTO;
import ru.kid.dto.UserDTO;
import ru.kid.mapper.GroupMapper;
import ru.kid.mapper.ProjectMapper;
import ru.kid.mapper.UserMapper;
import ru.kid.model.Group;
import ru.kid.model.Project;
import ru.kid.model.User;
import ru.kid.repository.GroupRepository;
import ru.kid.repository.ProjectRepository;
import ru.kid.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class GroupService {
    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private GroupMapper groupMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProjectRepository projectRepository;

    @Autowired
    private ProjectMapper projectMapper;

    @Autowired
    private UserMapper userMapper;

    public List<GroupDTO> getAllGroups() {
        List<Group> groups = groupRepository.findAll();
        return groups.stream()
                .map(groupMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public GroupDTO createGroup(GroupCreateRequest request) {
        Group group = Group.builder()
                .name(request.getName())
                .build();

        // Устанавливаем руководителя, если указан
        if (request.getLeaderId() != null) {
            User leader = userRepository.findById(request.getLeaderId())
                    .orElseThrow(() -> new RuntimeException("Пользователь с ID " + request.getLeaderId() + " не найден"));
            group.setLeader(leader);
        }

        // Устанавливаем родительскую группу, если указана
        if (request.getParentGroupId() != null) {
            Group parentGroup = groupRepository.findById(request.getParentGroupId())
                    .orElseThrow(() -> new RuntimeException("Группа с ID " + request.getParentGroupId() + " не найдена"));
            group.setParentGroup(parentGroup);
        }

        group = groupRepository.save(group);
        return groupMapper.toDTO(group);
    }

    public GroupDTO getGroupById(Long id) {
        Group group = groupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Группа с ID " + id + " не найдена"));

        GroupDTO groupDTO = groupMapper.toDTO(group);

        // Получаем участников группы
        List<User> members = userRepository.findByGroupId(id);
        List<UserDTO> memberDTOs = members.stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
        groupDTO.setMembers(memberDTOs);

        // Получаем проекты группы
        List<Project> projects = projectRepository.findByGroupId(id);
        List<ProjectDTO> projectDTOs = projects.stream()
                .map(projectMapper::toDTO)
                .collect(Collectors.toList());
        groupDTO.setProjects(projectDTOs);

        return groupDTO;
    }

    @Transactional
    public void addMemberToGroup(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Группа с ID " + groupId + " не найдена"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Пользователь с ID " + userId + " не найден"));

        // Проверяем, не состоит ли уже пользователь в группе
        if (user.getGroup() != null && user.getGroup().getId().equals(groupId)) {
            throw new RuntimeException("Пользователь уже является участником этой группы");
        }

        user.setGroup(group);
        userRepository.save(user);
    }

    @Transactional
    public void removeMemberFromGroup(Long groupId, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Пользователь с ID " + userId + " не найден"));

        if (user.getGroup() == null || !user.getGroup().getId().equals(groupId)) {
            throw new RuntimeException("Пользователь не является участником этой группы");
        }

        user.setGroup(null);
        userRepository.save(user);
    }
}

