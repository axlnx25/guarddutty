package com.douane.guarddutty.groups.controller;

import com.douane.guarddutty.groups.dto.*;
import com.douane.guarddutty.groups.service.GroupService;
import com.douane.guarddutty.shared.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/groups")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
public class GroupController {

    private final GroupService groupService;

    /** GET /api/groups?promotionId= */
    @GetMapping
    public ResponseEntity<ApiResponse<List<GroupDto>>> getAll(
            @RequestParam(required = false) UUID promotionId) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.findAll(promotionId)));
    }

    /** GET /api/groups/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.findById(id)));
    }

    /** POST /api/groups */
    @PostMapping
    public ResponseEntity<ApiResponse<GroupDto>> create(
            @Valid @RequestBody CreateGroupRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(groupService.create(req), "Groupe créé"));
    }

    /** PUT /api/groups/{id} — mise à jour des membres */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<GroupDto>> updateMembers(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateGroupMembersRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.updateMembers(id, req),
                "Membres mis à jour"));
    }

    /** DELETE /api/groups/{id} */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable UUID id) {
        groupService.delete(id);
        return ResponseEntity.ok(ApiResponse.ok("Groupe supprimé"));
    }

    /** POST /api/groups/generate */
    @PostMapping("/generate")
    public ResponseEntity<ApiResponse<GenerateGroupsResult>> generate(
            @Valid @RequestBody GenerateGroupsRequest req) {
        return ResponseEntity.ok(ApiResponse.ok(groupService.generate(req),
                "Groupes générés avec succès"));
    }
}
