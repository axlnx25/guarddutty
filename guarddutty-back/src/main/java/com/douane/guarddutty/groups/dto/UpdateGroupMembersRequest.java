package com.douane.guarddutty.groups.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.util.List;
import java.util.UUID;

@Data
public class UpdateGroupMembersRequest {
    @NotNull
    private List<UUID> memberIds;
}
