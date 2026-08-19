package com.polisync.polisync.dto.department;

import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class DepartmentResponse {

    private Long id;
    private String name;
    private DepartmentCode code;
    private String description;
    private String contactEmail;
    private String contactPhone;
    private boolean active;
    private Instant createdAt;
    private Instant updatedAt;

    public static DepartmentResponse from(Department department) {
        return DepartmentResponse.builder()
                .id(department.getId())
                .name(department.getName())
                .code(department.getCode())
                .description(department.getDescription())
                .contactEmail(department.getContactEmail())
                .contactPhone(department.getContactPhone())
                .active(department.isActive())
                .createdAt(department.getCreatedAt())
                .updatedAt(department.getUpdatedAt())
                .build();
    }
}
