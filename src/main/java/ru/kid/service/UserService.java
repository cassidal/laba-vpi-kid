package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.UserDTO;
import ru.kid.mapper.UserMapper;
import ru.kid.model.Group;
import ru.kid.model.User;
import ru.kid.repository.GroupRepository;
import ru.kid.repository.UserRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {
    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GroupRepository groupRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private UserMapper userMapper;

    public UserDTO getCurrentUser() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return userMapper.toDTO(user);
    }

    public List<UserDTO> getAllUsers(Long groupId) {
        List<User> users;
        if (groupId != null) {
            users = userRepository.findByGroupId(groupId);
        } else {
            users = userRepository.findAll();
        }
        return users.stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO createUser(UserDTO userDTO) {
        User user = User.builder()
                .fullName(userDTO.getFullName())
                .position(userDTO.getPosition())
                .brs(userDTO.getBrs() != null ? userDTO.getBrs() : 0)
                .quarterlyMinBrs(userDTO.getQuarterlyMinBrs())
                .username(userDTO.getFullName().toLowerCase().replaceAll("\\s+", "."))
                .password(passwordEncoder.encode("password")) // Default password
                .role(User.UserRole.USER)
                .build();

        if (userDTO.getGroupId() != null) {
            Group group = groupRepository.findById(userDTO.getGroupId())
                    .orElseThrow(() -> new RuntimeException("Group not found"));
            user.setGroup(group);
        }

        user = userRepository.save(user);
        return userMapper.toDTO(user);
    }

    public User getCurrentUserEntity() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}

