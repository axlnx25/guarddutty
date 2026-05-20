package com.douane.guarddutty.students.dto;

import lombok.Builder;
import lombok.Getter;
import java.util.List;

@Getter @Builder
public class ImportResultDto {
    private int totalRows;
    private int successRows;
    private int failedRows;
    private int duplicateRows;
    private List<ImportError> errors;

    @Getter @Builder
    public static class ImportError {
        private int    line;
        private String field;
        private String message;
    }
}
