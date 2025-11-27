package ru.kid.mapper;

import org.springframework.stereotype.Component;
import ru.kid.dto.GroupDTO;
import ru.kid.model.Group;

@Component
public class GroupMapper {
    public GroupDTO toDTO(Group group) {
        if (group == null) {
            return null;
        }
        return GroupDTO.builder()
                .id(group.getId())
                .name(group.getName())
                .leaderId(group.getLeader() != null ? group.getLeader().getId() : null)
                .leaderName(group.getLeader() != null ? group.getLeader().getFullName() : null)
                .parentGroupId(group.getParentGroup() != null ? group.getParentGroup().getId() : null)
                .build();
    }
}

