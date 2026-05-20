package com.douane.guarddutty.auth.repository;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.shared.domain.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByMatricule(String matricule);

    boolean existsByMatricule(String matricule);

    List<User> findByRoleIn(List<Role> roles);

    List<User> findByRole(Role role);
}
