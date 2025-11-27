package ru.kid.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import ru.kid.model.Group;
import java.util.List;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {
    List<Group> findByParentGroupIsNull();
    List<Group> findByParentGroupId(Long parentGroupId);
}

