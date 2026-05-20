package com.douane.guarddutty.auth.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.dto.*;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.shared.domain.Role;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository    userRepository;
    private final StudentRepository studentRepository;
    private final JwtService        jwtService;
    private final PasswordEncoder   passwordEncoder;
    private final AuditService      auditService;

    private static final String CHARSET =
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#!";

    // ── Login ─────────────────────────────────────────────────

    @Transactional
    public LoginResponse login(LoginRequest req) {
        String matricule = normalizeMatricule(req.getMatricule());
        User user = userRepository.findByMatricule(matricule)
                .orElseThrow(ApiException::invalidCredentials);

        if (!user.isActive()) {
            throw ApiException.accountDisabled();
        }

        String storedHash = user.getPasswordHash();
        if (storedHash == null || storedHash.isBlank()
                || !passwordEncoder.matches(req.getPassword(), storedHash.trim())) {
            throw ApiException.invalidCredentials();
        }

        user.setLastLogin(Instant.now());
        userRepository.save(user);

        auditService.log("USER_LOGIN", "User", user.getId(),
                Map.of("matricule", user.getMatricule(), "role", user.getRole().name()));

        // Résoudre le promotionId pour les élèves
        UUID promotionId = null;
        if (user.getRole() == Role.ELEVE) {
            promotionId = studentRepository.findByUserId(user.getId())
                    .map(s -> s.getPromotion().getId())
                    .orElse(null);
        }

        String token = jwtService.generateToken(user, promotionId);

        return buildLoginResponse(user, token, promotionId);
    }

    // ── Change password ───────────────────────────────────────

    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User", userId.toString()));

        if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
            throw ApiException.invalidCurrentPassword();
        }

        if (!req.getNewPassword().equals(req.getConfirmPassword())) {
            throw new ApiException("PASSWORDS_DONT_MATCH",
                    "Les mots de passe ne correspondent pas",
                    org.springframework.http.HttpStatus.BAD_REQUEST, "confirmPassword");
        }

        user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        user.setPasswordMustChange(false);
        userRepository.save(user);

        log.info("Mot de passe changé pour l'utilisateur {}", user.getMatricule());
    }

    // ── Logout ────────────────────────────────────────────────

    public void logout(String bearerToken) {
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            jwtService.blacklist(bearerToken.substring(7));
        }
    }

    // ── Création compte admin (Super Admin uniquement) ────────

    @Transactional
    public CreateAdminResponse createAdmin(CreateAdminRequest req) {
        if (userRepository.existsByMatricule(req.getMatricule().trim())) {
            throw ApiException.duplicateMatricule(req.getMatricule());
        }

        String tempPassword = generateSecurePassword();

        User admin = User.builder()
                .matricule(req.getMatricule().trim().toUpperCase())
                .passwordHash(passwordEncoder.encode(tempPassword))
                .role(Role.ADMIN)
                .active(true)
                .passwordMustChange(true)   // obligatoire à la première connexion
                .build();

        userRepository.save(admin);
        log.info("Compte admin créé : {}", admin.getMatricule());

        auditService.log("ADMIN_CREATED", "User", admin.getId(),
                Map.of("matricule", admin.getMatricule()));

        return CreateAdminResponse.builder()
                .user(CreateAdminResponse.AdminInfo.builder()
                        .id(admin.getId())
                        .matricule(admin.getMatricule())
                        .role(admin.getRole())
                        .isActive(admin.isActive())
                        .build())
                .temporaryPassword(tempPassword)  // affiché une seule fois
                .build();
    }

    // ── Reset password (admin) ───────────────────────────────

    @Transactional
    public String resetPassword(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.notFound("User", userId.toString()));

        String tempPassword = generateSecurePassword();
        user.setPasswordHash(passwordEncoder.encode(tempPassword));
        user.setPasswordMustChange(true);
        userRepository.save(user);

        auditService.log("PASSWORD_RESET", "User", userId,
                Map.of("matricule", user.getMatricule()));

        return tempPassword;
    }

    // ── Helpers ───────────────────────────────────────────────

    private static String normalizeMatricule(String matricule) {
        return matricule == null ? "" : matricule.trim().toUpperCase();
    }

    private LoginResponse buildLoginResponse(User user, String token, UUID promotionId) {
        // Récupérer nom/prénom selon le rôle
        String nom    = user.getMatricule();
        String prenom = "";

        if (user.getRole() == Role.ELEVE) {
            var student = studentRepository.findByUserId(user.getId()).orElse(null);
            if (student != null) {
                nom    = student.getNom();
                prenom = student.getPrenom();
            }
        }

        return LoginResponse.builder()
                .accessToken(token)
                .passwordMustChange(user.isPasswordMustChange())
                .user(LoginResponse.UserInfo.builder()
                        .id(user.getId())
                        .nom(nom)
                        .prenom(prenom)
                        .matricule(user.getMatricule())
                        .role(user.getRole())
                        .promotionId(promotionId)
                        .build())
                .build();
    }

    private String generateSecurePassword() {
        var rng = new SecureRandom();
        var sb  = new StringBuilder(12);
        // Garantir au moins 1 majuscule, 1 chiffre, 1 spécial
        sb.append(randomChar("ABCDEFGHIJKLMNOPQRSTUVWXYZ", rng));
        sb.append(randomChar("0123456789", rng));
        sb.append(randomChar("@#!", rng));
        for (int i = 3; i < 12; i++) {
            sb.append(CHARSET.charAt(rng.nextInt(CHARSET.length())));
        }
        // Mélanger
        var chars = sb.toString().toCharArray();
        for (int i = chars.length - 1; i > 0; i--) {
            int j = rng.nextInt(i + 1);
            char tmp = chars[i]; chars[i] = chars[j]; chars[j] = tmp;
        }
        return new String(chars);
    }

    private char randomChar(String source, SecureRandom rng) {
        return source.charAt(rng.nextInt(source.length()));
    }
}
