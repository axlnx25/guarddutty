package com.douane.guarddutty.auth.service;

import com.douane.guarddutty.TestEntityHelper;
import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.dto.*;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.shared.domain.Role;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.repository.StudentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock StudentRepository studentRepository;
    @Mock JwtService jwtService;
    @Mock PasswordEncoder passwordEncoder;
    @Mock AuditService auditService;

    @InjectMocks AuthService authService;

    User activeUser;
    String rawPassword = "password123";
    String encodedHash = "$2b$12$aQeQN1ouaGPZx3zM6V9n9OrkRYB5dHEYAge53ywcUJ5upPEpJka.2";

    @BeforeEach
    void setUp() {
        activeUser = User.builder()
                .matricule("2024-001")
                .passwordHash(encodedHash)
                .role(Role.ADMIN)
                .active(true)
                .passwordMustChange(false)
                .build();
        TestEntityHelper.setId(activeUser, UUID.randomUUID());
    }

    @Test
    void login_success_returnsJwtToken() {
        LoginRequest req = new LoginRequest();
        req.setMatricule("2024-001");
        req.setPassword(rawPassword);

        when(userRepository.findByMatricule("2024-001")).thenReturn(Optional.of(activeUser));
        when(passwordEncoder.matches(rawPassword, encodedHash)).thenReturn(true);
        when(jwtService.generateToken(activeUser, null)).thenReturn("jwt-token");

        LoginResponse response = authService.login(req);

        assertEquals("jwt-token", response.getAccessToken());
        assertFalse(response.isPasswordMustChange());
        verify(auditService).log(eq("USER_LOGIN"), eq("User"), eq(activeUser.getId()), any());
    }

    @Test
    void login_wrongPassword_throwsInvalidCredentials() {
        LoginRequest req = new LoginRequest();
        req.setMatricule("2024-001");
        req.setPassword("wrong");

        when(userRepository.findByMatricule("2024-001")).thenReturn(Optional.of(activeUser));
        when(passwordEncoder.matches("wrong", encodedHash)).thenReturn(false);

        ApiException ex = assertThrows(ApiException.class, () -> authService.login(req));
        assertEquals("INVALID_CREDENTIALS", ex.getCode());
    }

    @Test
    void login_disabledAccount_throwsAccountDisabled() {
        activeUser.setActive(false);
        LoginRequest req = new LoginRequest();
        req.setMatricule("2024-001");
        req.setPassword(rawPassword);

        when(userRepository.findByMatricule("2024-001")).thenReturn(Optional.of(activeUser));

        ApiException ex = assertThrows(ApiException.class, () -> authService.login(req));
        assertEquals("ACCOUNT_DISABLED", ex.getCode());
    }

    @Test
    void login_normalizesMatriculeCase() {
        LoginRequest req = new LoginRequest();
        req.setMatricule("2024-001");
        req.setPassword(rawPassword);

        when(userRepository.findByMatricule("2024-001")).thenReturn(Optional.of(activeUser));
        when(passwordEncoder.matches(rawPassword, encodedHash)).thenReturn(true);
        when(jwtService.generateToken(any(), any())).thenReturn("token");

        authService.login(req);
        verify(userRepository).findByMatricule("2024-001");
    }

    @Test
    void changePassword_wrongCurrent_throwsInvalidCurrentPassword() {
        ChangePasswordRequest req = new ChangePasswordRequest();
        req.setCurrentPassword("wrong");
        req.setNewPassword("newpass123");
        req.setConfirmPassword("newpass123");

        when(userRepository.findById(activeUser.getId())).thenReturn(Optional.of(activeUser));
        when(passwordEncoder.matches("wrong", encodedHash)).thenReturn(false);

        ApiException ex = assertThrows(ApiException.class,
                () -> authService.changePassword(activeUser.getId(), req));
        assertEquals("INVALID_CURRENT_PASSWORD", ex.getCode());
        assertEquals("currentPassword", ex.getField());
    }

    @Test
    void createAdmin_duplicateMatricule_throwsDuplicateMatricule() {
        CreateAdminRequest req = new CreateAdminRequest();
        req.setMatricule("ADMIN-01");

        when(userRepository.existsByMatricule("ADMIN-01")).thenReturn(true);

        ApiException ex = assertThrows(ApiException.class, () -> authService.createAdmin(req));
        assertEquals("DUPLICATE_MATRICULE", ex.getCode());
        assertEquals("matricule", ex.getField());
    }
}
