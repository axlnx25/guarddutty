package com.douane.guarddutty.groups.repository;

import com.douane.guarddutty.groups.domain.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMember, UUID> {

    List<GroupMember> findByGroupId(UUID groupId);

    void deleteByGroupId(UUID groupId);

    @Query("SELECT gm FROM GroupMember gm WHERE gm.student.id = :studentId")
    Optional<GroupMember> findByStudentId(@Param("studentId") UUID studentId);

    long countByGroupId(UUID groupId);
}
