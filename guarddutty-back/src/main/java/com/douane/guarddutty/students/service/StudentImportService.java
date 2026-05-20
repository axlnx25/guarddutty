package com.douane.guarddutty.students.service;

import com.douane.guarddutty.auth.domain.User;
import com.douane.guarddutty.auth.repository.UserRepository;
import com.douane.guarddutty.students.domain.ImportLog;
import com.douane.guarddutty.students.repository.ImportLogRepository;
import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.shared.domain.Role;
import com.douane.guarddutty.shared.domain.StudentStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.dto.ImportResultDto;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Import en masse d'élèves depuis un fichier Excel (.xlsx).
 *
 * Format attendu (ligne 1 = en-têtes ignorés) :
 *   Colonne A : Matricule (obligatoire)
 *   Colonne B : Nom       (obligatoire)
 *   Colonne C : Prénom    (obligatoire)
 *   Colonne D : Téléphone (optionnel)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class StudentImportService {

    private final StudentRepository   studentRepo;
    private final UserRepository      userRepo;
    private final PromotionRepository promotionRepo;
    private final ImportLogRepository importLogRepo;
    private final PasswordEncoder     passwordEncoder;

    @Transactional
    public ImportResultDto importFromExcel(
            MultipartFile file,
            UUID promotionId,
            boolean overwrite) throws IOException {

        Promotion promotion = promotionRepo.findById(promotionId)
                .orElseThrow(() -> ApiException.promotionNotFound(promotionId.toString()));

        List<ImportResultDto.ImportError> errors = new ArrayList<>();
        int total = 0, success = 0, failed = 0, duplicates = 0;

        try (InputStream is = file.getInputStream();
             Workbook wb = new XSSFWorkbook(is)) {

            Sheet sheet = wb.getSheetAt(0);
            int lastRow = sheet.getLastRowNum();

            // Ligne 0 = en-têtes → démarrer à 1
            for (int i = 1; i <= lastRow; i++) {
                Row row = sheet.getRow(i);
                if (row == null || isRowEmpty(row)) continue;

                total++;
                try {
                    processRow(row, i + 1, promotion, overwrite, errors);
                    success++;
                } catch (DuplicateRowException e) {
                    duplicates++;
                    errors.add(ImportResultDto.ImportError.builder()
                            .line(i + 1)
                            .field("matricule")
                            .message("Matricule " + e.getMatricule() + " déjà existant — ignoré")
                            .build());
                } catch (Exception e) {
                    failed++;
                    log.warn("Ligne {} ignorée : {}", i + 1, e.getMessage());
                    errors.add(ImportResultDto.ImportError.builder()
                            .line(i + 1)
                            .field("unknown")
                            .message(e.getMessage())
                            .build());
                }
            }
        }

        log.info("Import terminé — total={} succès={} doublons={} erreurs={}",
                total, success, duplicates, failed);

        importLogRepo.save(ImportLog.builder()
                .fileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : "import.xlsx")
                .promotionId(promotionId)
                .importedBy(getCurrentUserId())
                .totalRows(total)
                .successRows(success)
                .failedRows(failed)
                .duplicateRows(duplicates)
                .createdAt(Instant.now())
                .build());

        return ImportResultDto.builder()
                .totalRows(total)
                .successRows(success)
                .failedRows(failed)
                .duplicateRows(duplicates)
                .errors(errors)
                .build();
    }

    // ── Modèle Excel ──────────────────────────────────────────

    /**
     * Génère un fichier Excel de démonstration avec les en-têtes attendus.
     * Retourné comme byte[] pour envoi en HTTP.
     */
    public byte[] generateTemplate() throws IOException {
        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Élèves");

            // Style en-tête
            CellStyle headerStyle = wb.createCellStyle();
            Font headerFont = wb.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.LIGHT_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Ligne d'en-têtes
            Row header = sheet.createRow(0);
            String[] cols = {"Matricule *", "Nom *", "Prénom *", "Téléphone"};
            for (int c = 0; c < cols.length; c++) {
                Cell cell = header.createCell(c);
                cell.setCellValue(cols[c]);
                cell.setCellStyle(headerStyle);
                sheet.setColumnWidth(c, 5000);
            }

            // Ligne exemple
            Row example = sheet.createRow(1);
            example.createCell(0).setCellValue("2024-001");
            example.createCell(1).setCellValue("OUEDRAOGO");
            example.createCell(2).setCellValue("Nourr");
            example.createCell(3).setCellValue("+22670000001");

            java.io.ByteArrayOutputStream bos = new java.io.ByteArrayOutputStream();
            wb.write(bos);
            return bos.toByteArray();
        }
    }

    // ── Traitement d'une ligne ────────────────────────────────

    private void processRow(
            Row row, int lineNum,
            Promotion promotion,
            boolean overwrite,
            List<ImportResultDto.ImportError> errors) {

        // Variables final pour utilisation dans les lambdas
        final String matricule = getCellString(row, 0).trim().toUpperCase();
        final String nom       = getCellString(row, 1).trim().toUpperCase();
        final String prenom    = getCellString(row, 2).trim();
        final String telephone = getCellString(row, 3).trim();

        // Validation obligatoire
        if (matricule.isBlank()) throw new IllegalArgumentException("Matricule manquant");
        if (nom.isBlank())       throw new IllegalArgumentException("Nom manquant");
        if (prenom.isBlank())    throw new IllegalArgumentException("Prénom manquant");

        // Vérifier doublon
        if (userRepo.existsByMatricule(matricule)) {
            if (!overwrite) {
                throw new DuplicateRowException(matricule);
            }
            // overwrite=true → mettre à jour les données de l'élève existant
            userRepo.findByMatricule(matricule).ifPresent(u -> {
                studentRepo.findByUserId(u.getId()).ifPresent(s -> {
                    s.setNom(nom);
                    s.setPrenom(prenom);
                    if (!telephone.isBlank()) s.setTelephone(telephone);
                    studentRepo.save(s);
                });
            });
            return;
        }

        // Créer le compte utilisateur
        User user = User.builder()
                .matricule(matricule)
                .passwordHash(passwordEncoder.encode(matricule)) // mdp provisoire = matricule
                .role(Role.ELEVE)
                .active(true)
                .passwordMustChange(true)
                .build();
        userRepo.save(user);

        // Créer l'élève
        Student student = Student.builder()
                .user(user)
                .promotion(promotion)
                .nom(nom)
                .prenom(prenom)
                .telephone(telephone.isBlank() ? null : telephone)
                .statut(StudentStatus.ACTIF)
                .build();
        studentRepo.save(student);
    }

    // ── Utils ─────────────────────────────────────────────────

    private String getCellString(Row row, int col) {
        Cell cell = row.getCell(col, Row.MissingCellPolicy.RETURN_BLANK_AS_NULL);
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING  -> cell.getStringCellValue().trim();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default      -> "";
        };
    }

    private boolean isRowEmpty(Row row) {
        for (int c = row.getFirstCellNum(); c < row.getLastCellNum(); c++) {
            Cell cell = row.getCell(c);
            if (cell != null && cell.getCellType() != CellType.BLANK) return false;
        }
        return true;
    }

    private UUID getCurrentUserId() {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User u) {
            return u.getId();
        }
        return null;
    }

    private static class DuplicateRowException extends RuntimeException {
        private final String matricule;
        DuplicateRowException(String m) {
            super("Doublon : " + m);
            this.matricule = m;
        }
        String getMatricule() { return matricule; }
    }
}