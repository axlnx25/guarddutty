package com.douane.guarddutty.promotions.controller;

import com.douane.guarddutty.promotions.dto.CreatePromotionRequest;
import com.douane.guarddutty.promotions.dto.PromotionDto;
import com.douane.guarddutty.promotions.service.PromotionService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/promotions")
@RequiredArgsConstructor
public class PromotionController {

    private final PromotionService promotionService;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<PromotionDto>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(promotionService.findAll()));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(promotionService.findById(id)));
    }

    @GetMapping("/{id}/summary")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDto>> getSummary(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(promotionService.getSummary(id)));
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<PromotionDto>> create(
            @Valid @RequestBody CreatePromotionRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(promotionService.create(req), "Promotion créée"));
    }
}
