package com.douane.guarddutty.auth.service;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.shared.config.AppProperties;
import com.douane.guarddutty.shared.domain.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class JwtService {

    private final AppProperties props;

    // Tokens invalidés manuellement (logout) — en mémoire, reset au redémarrage.
    // Pour la prod : utiliser Redis avec TTL = expiration du token.
    private final java.util.Set<String> blacklistedTokens =
            java.util.Collections.synchronizedSet(new java.util.HashSet<>());

    // ── Génération ────────────────────────────────────────────

    public String generateToken(User user, UUID promotionId) {
        Instant now  = Instant.now();
        Instant exp  = now.plusMillis(props.getJwt().getExpirationMs());

        var builder = Jwts.builder()
                .subject(user.getId().toString())
                .claim("matricule", user.getMatricule())
                .claim("role", user.getRole().name())
                .claim("passwordMustChange", user.isPasswordMustChange())
                .issuedAt(Date.from(now))
                .expiration(Date.from(exp))
                .signWith(signingKey());

        // promotionId uniquement pour les élèves
        if (promotionId != null) {
            builder.claim("promotionId", promotionId.toString());
        }

        return builder.compact();
    }

    // ── Validation ────────────────────────────────────────────

    public boolean isValid(String token) {
        try {
            if (blacklistedTokens.contains(token)) return false;
            parseClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.debug("Token invalide : {}", e.getMessage());
            return false;
        }
    }

    public void blacklist(String token) {
        blacklistedTokens.add(token);
    }

    // ── Extraction ────────────────────────────────────────────

    public UUID extractUserId(String token) {
        return UUID.fromString(parseClaims(token).getSubject());
    }

    public String extractMatricule(String token) {
        return parseClaims(token).get("matricule", String.class);
    }

    public Role extractRole(String token) {
        return Role.valueOf(parseClaims(token).get("role", String.class));
    }

    public UUID extractPromotionId(String token) {
        String id = parseClaims(token).get("promotionId", String.class);
        return id != null ? UUID.fromString(id) : null;
    }

    public boolean extractPasswordMustChange(String token) {
        Boolean val = parseClaims(token).get("passwordMustChange", Boolean.class);
        return val != null && val;
    }

    // ── Interne ───────────────────────────────────────────────

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(signingKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey signingKey() {
        byte[] bytes = props.getJwt().getSecret()
                .getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(bytes);
    }
}
