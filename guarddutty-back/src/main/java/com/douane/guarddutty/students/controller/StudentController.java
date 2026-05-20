package com.douane.guarddutty.students.controller;

import com.douane.guarddutty.shared.domain.StudentStatus;
import com.douane.guarddutty.shared.dto.ApiResponse;
import com.douane.guarddutty.shared.dto.PagedResponse;
import com.douane.guarddutty.students.dto.*;
import com.douane.guarddutty.students.service.StudentImportService;
import com.douane.guarddutty.students.service.StudentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.UUID;

@RestController
@RequestMapping("/students")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class StudentController {

    private final StudentService       studentService;
    private final StudentImportService importService;

    /**
     * GET /api/students
     * Paramètres optionnels : promotionId, search, statut, page, size
     */
    @GetMapping
    public ResponseEntity<ApiResponse<PagedResponse<StudentDto>>> getAll(
            @RequestParam(required = false) UUID          promotionId,
            @RequestParam(required = false) String        search,
            @RequestParam(required = false) StudentStatus statut,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(ApiResponse.ok(
                studentService.findAll(promotionId, search, statut, page, size)));
    }

    /**
     * GET /api/students/{id}
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.findById(id)));
    }

    /**
     * POST /api/students
     * Crée un élève + son compte utilisateur avec mot de passe provisoire (= matricule).
     */
    @PostMapping
    public ResponseEntity<ApiResponse<StudentDto>> create(
            @Valid @RequestBody CreateStudentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(studentService.create(req), "Élève créé avec succès"));
    }

    /**
     * PUT /api/students/{id}
     * Modifie les données de l'élève (nom, prénom, téléphone, promotion, statut).
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentDto>> update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStudentRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.update(id, req)));
    }

    /**
     * PATCH /api/students/{id}/status
     * Suspend ou réactive un élève sans renvoyer tout le corps.
     */
    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<StudentDto>> setStatus(
            @PathVariable UUID id,
            @Valid @RequestBody SetStudentStatusRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.setStatus(id, req.getStatut())));
    }

    /**
     * POST /api/students/import
     * Import en masse depuis un fichier Excel (.xlsx).
     * Paramètres multipart : file, promotionId, overwrite (bool).
     */
    @PostMapping(value = "/import", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ImportResultDto>> importStudents(
            @RequestParam("file")        MultipartFile file,
            @RequestParam("promotionId") UUID          promotionId,
            @RequestParam(value = "overwrite", defaultValue = "false") boolean overwrite)
            throws IOException {

        if (file.isEmpty()) {
            throw new com.douane.guarddutty.shared.exception.ApiException(
                    "FILE_EMPTY", "Le fichier est vide", HttpStatus.BAD_REQUEST);
        }

        String filename = file.getOriginalFilename();
        if (filename != null && !filename.endsWith(".xlsx") && !filename.endsWith(".xls")) {
            throw new com.douane.guarddutty.shared.exception.ApiException(
                    "INVALID_FILE_TYPE", "Seuls les fichiers .xlsx et .xls sont acceptés",
                    HttpStatus.BAD_REQUEST);
        }

        ImportResultDto result = importService.importFromExcel(file, promotionId, overwrite);
        return ResponseEntity.ok(ApiResponse.ok(result,
                result.getSuccessRows() + " élèves importés"));
    }

    /**
     * GET /api/students/import/template
     * Télécharge le modèle Excel vierge.
     */
    @GetMapping("/import/template")
    public ResponseEntity<byte[]> downloadTemplate() throws IOException {
        byte[] bytes = importService.generateTemplate();
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"modele_import_eleves.xlsx\"")
                .body(bytes);
    }
}
