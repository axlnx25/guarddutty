package com.douane.guarddutty.promotions.service;

import com.douane.guarddutty.promotions.domain.Promotion;
import com.douane.guarddutty.promotions.dto.CreatePromotionRequest;
import com.douane.guarddutty.promotions.dto.PromotionDto;
import com.douane.guarddutty.promotions.mapper.PromotionMapper;
import com.douane.guarddutty.promotions.repository.PromotionRepository;
import com.douane.guarddutty.scheduling.repository.DutyRepository;
import com.douane.guarddutty.settings.repository.SettingsRepository;
import com.douane.guarddutty.shared.domain.DutyStatus;
import com.douane.guarddutty.shared.exception.ApiException;
import com.douane.guarddutty.students.repository.StudentRepository;
import com.douane.guarddutty.groups.repository.GroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PromotionService {

    private final PromotionRepository promotionRepo;
    private final StudentRepository   studentRepo;
    private final GroupRepository     groupRepo;
    private final SettingsRepository  settingsRepo;
    private final DutyRepository      dutyRepo;
    private final PromotionMapper     mapper;

    @Transactional(readOnly = true)
    public List<PromotionDto> findAll() {
        return promotionRepo.findAll().stream()
                .map(this::toEnrichedDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public PromotionDto findById(UUID id) {
        Promotion p = promotionRepo.findById(id)
                .orElseThrow(() -> ApiException.promotionNotFound(id.toString()));
        return toEnrichedDto(p);
    }

    @Transactional
    public PromotionDto create(CreatePromotionRequest req) {
        if (promotionRepo.existsByCode(req.getCode().trim().toUpperCase())) {
            throw new ApiException("DUPLICATE_CODE",
                    "Le code " + req.getCode() + " est déjà utilisé",
                    org.springframework.http.HttpStatus.CONFLICT, "code");
        }
        Promotion p = Promotion.builder()
                .name(req.getName().trim())
                .code(req.getCode().trim().toUpperCase())
                .anneeScolaire(req.getAnneeScolaire().trim())
                .active(true)
                .build();
        return toEnrichedDto(promotionRepo.save(p));
    }

    @Transactional(readOnly = true)
    public PromotionDto getSummary(UUID id) {
        return findById(id);
    }

    // ── Helpers ───────────────────────────────────────────────

    private PromotionDto toEnrichedDto(Promotion p) {
        long studentCount = studentRepo.countByPromotionId(p.getId());
        long groupCount   = groupRepo.countByPromotionId(p.getId());
        boolean hasConfig = settingsRepo.existsByPromotionId(p.getId());
        long ongoingDuties = dutyRepo.countByPromotionIdAndStatus(p.getId(), DutyStatus.EN_COURS);

        return PromotionDto.builder()
                .id(p.getId())
                .name(p.getName())
                .code(p.getCode())
                .anneeScolaire(p.getAnneeScolaire())
                .isActive(p.isActive())
                .studentCount(studentCount)
                .groupCount(groupCount)
                .hasConfig(hasConfig)
                .build();
    }
}
