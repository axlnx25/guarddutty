package com.douane.guarddutty.shared.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Exception métier — traduite par GlobalExceptionHandler en ErrorResponse JSON.
 * Utiliser les factory methods pour garantir les codes attendus par le frontend.
 */
@Getter
public class ApiException extends RuntimeException {

    private final String code;
    private final HttpStatus status;
    private final String field;

    public ApiException(String code, String message, HttpStatus status) {
        super(message);
        this.code   = code;
        this.status = status;
        this.field  = null;
    }

    public ApiException(String code, String message, HttpStatus status, String field) {
        super(message);
        this.code   = code;
        this.status = status;
        this.field  = field;
    }

    // ── Factory methods — codes attendus explicitement par le frontend ──

    public static ApiException invalidCredentials() {
        return new ApiException("INVALID_CREDENTIALS",
                "Matricule ou mot de passe incorrect", HttpStatus.UNAUTHORIZED);
    }

    public static ApiException accountDisabled() {
        return new ApiException("ACCOUNT_DISABLED",
                "Ce compte est suspendu", HttpStatus.UNAUTHORIZED);
    }

    public static ApiException invalidCurrentPassword() {
        return new ApiException("INVALID_CURRENT_PASSWORD",
                "Le mot de passe actuel est incorrect", HttpStatus.BAD_REQUEST, "currentPassword");
    }

    public static ApiException tokenExpired() {
        return new ApiException("TOKEN_EXPIRED",
                "Session expirée, veuillez vous reconnecter", HttpStatus.UNAUTHORIZED);
    }

    public static ApiException notFound(String entity, String id) {
        return new ApiException("NOT_FOUND",
                entity + " introuvable : " + id, HttpStatus.NOT_FOUND);
    }

    public static ApiException duplicateMatricule(String matricule) {
        return new ApiException("DUPLICATE_MATRICULE",
                "Le matricule " + matricule + " est déjà utilisé",
                HttpStatus.CONFLICT, "matricule");
    }

    public static ApiException groupHasFutureDuties(String groupName, int count) {
        return new ApiException("GROUP_HAS_FUTURE_DUTIES",
                "Le groupe " + groupName + " a " + count + " permanences planifiées. Annulez-les d'abord.",
                HttpStatus.CONFLICT);
    }

    public static ApiException dutyCantBeCancelled(String status) {
        return new ApiException("DUTY_NOT_CANCELLABLE",
                "Un créneau avec le statut " + status + " ne peut pas être annulé",
                HttpStatus.UNPROCESSABLE_ENTITY);
    }

    public static ApiException promotionNotFound(String id) {
        return new ApiException("PROMOTION_NOT_FOUND",
                "Promotion introuvable : " + id, HttpStatus.NOT_FOUND);
    }

    public static ApiException promotionHasNoConfig(String id) {
        return new ApiException("PROMOTION_NO_CONFIG",
                "Aucune configuration définie pour cette promotion : " + id, HttpStatus.UNPROCESSABLE_ENTITY);
    }

    public static ApiException forbidden() {
        return new ApiException("FORBIDDEN",
                "Accès interdit", HttpStatus.FORBIDDEN);
    }
}
