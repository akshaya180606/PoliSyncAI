package com.polisync.polisync.dto.hospital;

import com.polisync.polisync.entity.EmergencyAvailability;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateHospitalAvailabilityRequest {

    @NotNull(message = "Emergency availability status is required")
    private EmergencyAvailability emergencyAvailable;

    @Min(value = 0, message = "Available beds cannot be negative")
    private Integer availableBeds;

    @Min(value = 0, message = "Available ICU beds cannot be negative")
    private Integer availableIcuBeds;

    private Boolean oxygenAvailable;
    private Boolean ambulanceFacility;
}
