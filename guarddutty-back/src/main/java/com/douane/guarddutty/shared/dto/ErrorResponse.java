package com.douane.guarddutty.shared.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

/**
 * Enveloppe standard pour toutes les erreurs.
 * Le frontend gère : code, message, field (optionnel pour validation).
 */
@Getter
@Builder
public class ErrorResponse {

    private final boolean success = false;
    private final ErrorDetail error;
    private final String timestamp;

    public static ErrorResponse of(String code, String message) {
        return ErrorResponse.builder()
                .error(ErrorDetail.builder().code(code).message(message).build())
                .timestamp(Instant.now().toString())
                .build();
    }

    public static ErrorResponse of(String code, String message, String field) {
        return ErrorResponse.builder()
                .error(ErrorDetail.builder().code(code).message(message).field(field).build())
                .timestamp(Instant.now().toString())
                .build();
    }

    @Getter
    @Builder
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ErrorDetail {
        private final String code;
        private final String message;
        private final String field;
    }
}
