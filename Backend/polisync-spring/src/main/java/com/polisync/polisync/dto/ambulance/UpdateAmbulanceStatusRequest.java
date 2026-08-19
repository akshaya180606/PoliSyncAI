package com.polisync.polisync.dto.ambulance;

import com.polisync.polisync.entity.AmbulanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateAmbulanceStatusRequest {

    @NotNull(message = "Status is required")
    private AmbulanceStatus status;
}
