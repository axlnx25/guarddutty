package com.douane.guarddutty.export.controller;

import com.douane.guarddutty.export.service.ExportService;
import com.douane.guarddutty.shared.exception.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/export")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class ExportController {

    private final ExportService exportService;

    /** GET /api/export/students?format=xlsx|pdf&promotionId= */
    @GetMapping("/students")
    public ResponseEntity<byte[]> exportStudents(
            @RequestParam(required = false) UUID   promotionId,
            @RequestParam(defaultValue = "xlsx")   String format) throws IOException {

        byte[] data = isPdf(format)
                ? exportService.exportStudentsPdf(promotionId)
                : exportService.exportStudentsExcel(promotionId, true);

        String ext = isPdf(format) ? "pdf" : "xlsx";
        String contentType = isPdf(format)
                ? MediaType.APPLICATION_PDF_VALUE
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

        return download(data, "eleves." + ext, contentType);
    }

    /** GET /api/export/planning?format=xlsx|pdf&promotionId=&from=&to= */
    @GetMapping("/planning")
    public ResponseEntity<byte[]> exportPlanning(
            @RequestParam(required = false) UUID       promotionId,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "xlsx") String format) throws IOException {

        if (promotionId == null) {
            throw new ApiException("PROMOTION_ID_REQUIRED",
                    "Le paramètre promotionId est obligatoire",
                    HttpStatus.BAD_REQUEST, "promotionId");
        }

        LocalDate dateFrom = from != null ? from : LocalDate.now().minusMonths(1);
        LocalDate dateTo   = to   != null ? to   : LocalDate.now().plusMonths(1);

        byte[] data = isPdf(format)
                ? exportService.exportPlanningPdf(promotionId, dateFrom, dateTo)
                : exportService.exportPlanningExcel(promotionId, dateFrom, dateTo, true);

        String ext = isPdf(format) ? "pdf" : "xlsx";
        String contentType = isPdf(format)
                ? MediaType.APPLICATION_PDF_VALUE
                : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

        return download(data, "planning." + ext, contentType);
    }

    /** GET /api/export/audit?format=csv */
    @GetMapping("/audit")
    public ResponseEntity<byte[]> exportAudit(
            @RequestParam(defaultValue = "csv") String format) {
        if (!"csv".equalsIgnoreCase(format)) {
            throw new ApiException("UNSUPPORTED_FORMAT",
                    "Seul le format CSV est supporté pour l'audit",
                    HttpStatus.BAD_REQUEST, "format");
        }
        byte[] data = exportService.exportAuditCsv();
        return download(data, "audit.csv", "text/csv; charset=UTF-8");
    }

    private static boolean isPdf(String format) {
        return "pdf".equalsIgnoreCase(format);
    }

    private ResponseEntity<byte[]> download(byte[] data, String filename, String contentType) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + filename + "\"")
                .body(data);
    }
}
