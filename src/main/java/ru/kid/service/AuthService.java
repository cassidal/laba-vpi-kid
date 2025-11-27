package ru.kid.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kid.dto.LoginRequest;
import ru.kid.dto.LoginResponse;
import ru.kid.dto.RegisterRequest;
import ru.kid.dto.RegisterResponse;
import ru.kid.model.Group;
import ru.kid.model.User;
import ru.kid.repository.GroupRepository;
import ru.kid.repository.UserRepository;
import ru.kid.security.JwtUtil;

@Service
public class AuthService {
    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private GroupRepository groupRepository;

    public LoginResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getUsername());
        String token = jwtUtil.generateToken(userDetails);

        return new LoginResponse(token);
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        // Проверяем, что пользователь с таким username не существует
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            throw new RuntimeException("Пользователь с таким именем уже существует");
        }

        // Создаем нового пользователя
        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .position(request.getPosition())
                .brs(0)
                .quarterlyMinBrs(request.getQuarterlyMinBrs())
                .role(User.UserRole.USER)
                .build();

        // Устанавливаем группу, если указана
        if (request.getGroupId() != null) {
            Group group = groupRepository.findById(request.getGroupId())
                    .orElseThrow(() -> new RuntimeException("Группа не найдена"));
            user.setGroup(group);
        }

        user = userRepository.save(user);

        // Генерируем токен для автоматического входа
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getUsername());
        String token = jwtUtil.generateToken(userDetails);

        return new RegisterResponse(
                "Пользователь успешно зарегистрирован",
                user.getUsername(),
                token
        );
    }
}

