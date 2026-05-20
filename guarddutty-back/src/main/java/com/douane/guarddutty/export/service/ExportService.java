package com.douane.guarddutty.export.service;

import com.douane.guarddutty.admin.service.AuditService;
import com.douane.guarddutty.groups.repository.GroupMemberRepository;
import com.douane.guarddutty.rotation.repository.SideAssignmentRepository;
import com.douane.guarddutty.scheduling.domain.Duty;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.shared.domain.GuardSide;
import com.douane.guarddutty.students.domain.Student;
import com.douane.guarddutty.students.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.xhtmlrenderer.pdf.ITextRenderer;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportService {

    private final StudentRepository        studentRepo;
    private final DutyRepository           dutyRepo;
    private final SideAssignmentRepository sideRepo;
    private final GroupMemberRepository    memberRepo;
    private final AuditService             auditService;
    private final TemplateEngine           templateEngine;

    private static final DateTimeFormatter DT_FMT =
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    // ── Export Excel — Élèves ─────────────────────────────────

    @Transactional(readOnly = true)
    public byte[] exportStudentsExcel(UUID promotionId, boolean includeMatricule) throws IOException {
        List<Student> students = loadStudents(promotionId);

        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Élèves");
            CellStyle headerStyle = createHeaderStyle(wb);

            Row header = sheet.createRow(0);
            int col = 0;
            if (includeMatricule) {
                createCell(header, col++, "Matricule", headerStyle);
            }
            createCell(header, col++, "Nom",       headerStyle);
            createCell(header, col++, "Prénom",    headerStyle);
            createCell(header, col++, "Téléphone", headerStyle);
            createCell(header, col++, "Promotion", headerStyle);
            createCell(header, col++, "Groupe",    headerStyle);
            createCell(header, col,   "Statut",    headerStyle);

            int rowNum = 1;
            for (Student s : students) {
                Row row = sheet.createRow(rowNum++);
                col = 0;
                if (includeMatricule) {
                    row.createCell(col++).setCellValue(s.getUser().getMatricule());
                }
                row.createCell(col++).setCellValue(s.getNom());
                row.createCell(col++).setCellValue(s.getPrenom());
                row.createCell(col++).setCellValue(s.getTelephone() != null ? s.getTelephone() : "");
                row.createCell(col++).setCellValue(s.getPromotion().getCode());
                row.createCell(col++).setCellValue(resolveGroupName(s));
                row.createCell(col).setCellValue(s.getStatut().name());
            }

            for (int c = 0; c <= col; c++) sheet.autoSizeColumn(c);

            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            wb.write(bos);
            return bos.toByteArray();
        }
    }

    // ── Export PDF — Élèves ───────────────────────────────────

    @Transactional(readOnly = true)
    public byte[] exportStudentsPdf(UUID promotionId) throws IOException {
        List<Student> students = loadStudents(promotionId);

        List<Map<String, String>> rows = students.stream()
                .map(s -> Map.of(
                        "matricule",     s.getUser().getMatricule(),
                        "nom",           s.getNom(),
                        "prenom",        s.getPrenom(),
                        "telephone",     s.getTelephone() != null ? s.getTelephone() : "—",
                        "promotionCode", s.getPromotion().getCode(),
                        "groupName",     resolveGroupName(s),
                        "statut",        s.getStatut().name()
                ))
                .toList();

        String promotionName = students.isEmpty() ? null : students.get(0).getPromotion().getName();

        Context ctx = new Context();
        ctx.setVariable("students", rows);
        ctx.setVariable("generatedAt", LocalDateTime.now().format(DT_FMT));
        ctx.setVariable("promotionName", promotionName);

        return htmlToPdf(templateEngine.process("export-students", ctx));
    }

    // ── Export Excel — Planning ───────────────────────────────

    @Transactional(readOnly = true)
    public byte[] exportPlanningExcel(UUID promotionId, LocalDate from, LocalDate to,
                                       boolean includeMatricule) throws IOException {
        List<Duty> duties = dutyRepo.findByPromotionIdAndDateBetween(promotionId, from, to);

        try (Workbook wb = new XSSFWorkbook()) {
            Sheet sheet = wb.createSheet("Planning");
            CellStyle headerStyle = createHeaderStyle(wb);

            Row header = sheet.createRow(0);
            createCell(header, 0, "Date",         headerStyle);
            createCell(header, 1, "Début",        headerStyle);
            createCell(header, 2, "Fin",          headerStyle);
            createCell(header, 3, "Groupe",       headerStyle);
            createCell(header, 4, "Statut",       headerStyle);
            createCell(header, 5, "Membres Nord", headerStyle);
            createCell(header, 6, "Membres Sud",  headerStyle);

            int rowNum = 1;
            for (Duty d : duties) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(d.getDate().toString());
                row.createCell(1).setCellValue(d.getStartTime().toString());
                row.createCell(2).setCellValue(d.getEndTime().toString());
                row.createCell(3).setCellValue(d.getGroup().getName());
                row.createCell(4).setCellValue(d.getStatus().name());

                var sides = splitSides(d.getId(), includeMatricule);
                row.createCell(5).setCellValue(sides.north());
                row.createCell(6).setCellValue(sides.south());
            }

            for (int c = 0; c <= 6; c++) sheet.autoSizeColumn(c);

            ByteArrayOutputStream bos = new ByteArrayOutputStream();
            wb.write(bos);
            return bos.toByteArray();
        }
    }

    // ── Export PDF — Planning ───────────────────────────────────

    @Transactional(readOnly = true)
    public byte[] exportPlanningPdf(UUID promotionId, LocalDate from, LocalDate to) throws IOException {
        List<Duty> duties = dutyRepo.findByPromotionIdAndDateBetween(promotionId, from, to);

        List<Map<String, String>> rows = duties.stream()
                .map(d -> {
                    var sides = splitSides(d.getId(), false);
                    return Map.of(
                            "date",      d.getDate().toString(),
                            "timeRange", d.getStartTime() + " – " + d.getEndTime(),
                            "groupName", d.getGroup().getName(),
                            "status",    d.getStatus().name(),
                            "north",     sides.north(),
                            "south",     sides.south()
                    );
                })
                .toList();

        Context ctx = new Context();
        ctx.setVariable("rows", rows);
        ctx.setVariable("from", from.toString());
        ctx.setVariable("to", to.toString());
        ctx.setVariable("generatedAt", LocalDateTime.now().format(DT_FMT));

        return htmlToPdf(templateEngine.process("export-planning", ctx));
    }

    // ── Export CSV — Audit ────────────────────────────────────

    @Transactional(readOnly = true)
    public byte[] exportAuditCsv() {
        List<Map<String, Object>> logs = auditService.getAll(0, 10_000);

        StringBuilder sb = new StringBuilder("id,action,entityType,performedBy,createdAt,details\n");
        for (Map<String, Object> log : logs) {
            sb.append(escapeCsv(String.valueOf(log.get("id")))).append(',');
            sb.append(escapeCsv(String.valueOf(log.get("action")))).append(',');
            sb.append(escapeCsv(String.valueOf(log.get("entityType")))).append(',');
            sb.append(escapeCsv(String.valueOf(log.get("performedBy")))).append(',');
            sb.append(escapeCsv(String.valueOf(log.get("createdAt")))).append(',');
            sb.append(escapeCsv(String.valueOf(log.get("details")))).append('\n');
        }
        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    // ── Helpers ───────────────────────────────────────────────

    private List<Student> loadStudents(UUID promotionId) {
        return studentRepo.findWithFilters(
                promotionId, null,
                org.springframework.data.domain.Pageable.unpaged()
        ).getContent();
    }

    private String resolveGroupName(Student s) {
        return memberRepo.findByStudentId(s.getId())
                .map(m -> m.getGroup().getName())
                .orElse("—");
    }

    private SideLabels splitSides(UUID dutyId, boolean includeMatricule) {
        var assignments = sideRepo.findByDutyId(dutyId);
        String north = assignments.stream()
                .filter(a -> a.getSide() == GuardSide.NORTH)
                .map(a -> formatMember(a, includeMatricule))
                .collect(Collectors.joining(" | "));
        String south = assignments.stream()
                .filter(a -> a.getSide() == GuardSide.SOUTH)
                .map(a -> formatMember(a, includeMatricule))
                .collect(Collectors.joining(" | "));
        return new SideLabels(north.isEmpty() ? "—" : north, south.isEmpty() ? "—" : south);
    }

    private String formatMember(
            com.douane.guarddutty.rotation.domain.SideAssignment a, boolean includeMatricule) {
        if (includeMatricule) {
            return a.getStudent().getPrenom() + " " + a.getStudent().getNom()
                    + " (" + a.getStudent().getUser().getMatricule() + ")";
        }
        return a.getStudent().getPrenom() + " " + a.getStudent().getNom();
    }

    private byte[] htmlToPdf(String html) throws IOException {
        try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
            ITextRenderer renderer = new ITextRenderer();
            renderer.setDocumentFromString(html);
            renderer.layout();
            renderer.createPDF(os);
            return os.toByteArray();
        }
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private CellStyle createHeaderStyle(Workbook wb) {
        CellStyle style = wb.createCellStyle();
        Font font = wb.createFont();
        font.setBold(true);
        style.setFont(font);
        style.setFillForegroundColor(IndexedColors.CORNFLOWER_BLUE.getIndex());
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }

    private void createCell(Row row, int col, String value, CellStyle style) {
        Cell cell = row.createCell(col);
        cell.setCellValue(value);
        cell.setCellStyle(style);
    }

    private record SideLabels(String north, String south) {}
}
