package com.polisync.polisync.dto.emergency;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DispatchRequest {

    @NotNull(message = "Ambulance ID is required")
    private Long ambulanceId;

    private Long hospitalId;
    private String notes;
}
