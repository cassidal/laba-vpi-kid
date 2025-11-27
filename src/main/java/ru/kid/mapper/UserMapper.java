package ru.kid.mapper;

import org.springframework.stereotype.Component;
import ru.kid.dto.UserDTO;
import ru.kid.model.User;

@Component
public class UserMapper {
    public UserDTO toDTO(User user) {
        if (user == null) {
            return null;
        }
        return UserDTO.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .position(user.getPosition())
                .brs(user.getBrs())
                .quarterlyMinBrs(user.getQuarterlyMinBrs())
                .groupId(user.getGroup() != null ? user.getGroup().getId() : null)
                .groupName(user.getGroup() != null ? user.getGroup().getName() : null)
                .build();
    }
}

