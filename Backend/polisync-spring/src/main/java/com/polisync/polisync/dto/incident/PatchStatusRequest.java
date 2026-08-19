package com.polisync.polisync.dto.incident;

import com.polisync.polisync.entity.IncidentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PatchStatusRequest {

    @NotNull(message = "Status is required")
    private IncidentStatus status;

    private String note;
}
