package com.polisync.polisync.dto.incident;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AssignIncidentRequest {

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    private Long officerId;

    private String note;
}
