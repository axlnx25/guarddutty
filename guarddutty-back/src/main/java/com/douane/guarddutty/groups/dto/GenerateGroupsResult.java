package com.douane.guarddutty.groups.dto;

import lombok.Builder;
import lombok.Getter;

@Getter @Builder
public class GenerateGroupsResult {
    private int groupsCreated;
    private int studentsAssigned;
    private int studentsWithoutGroup;
}
