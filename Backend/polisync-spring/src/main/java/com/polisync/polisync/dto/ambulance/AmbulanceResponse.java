package com.polisync.polisync.dto.ambulance;

import com.polisync.polisync.entity.Ambulance;
import com.polisync.polisync.entity.AmbulanceStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class AmbulanceResponse {

    private Long id;
    private String vehicleNumber;
    private AmbulanceStatus status;
    private Double latitude;
    private Double longitude;
    private Long hospitalId;
    private String hospitalName;
    private Long driverId;
    private String driverName;
    private Long currentIncidentId;
    private String currentIncidentCode;
    private Instant updatedAt;

    public static AmbulanceResponse from(Ambulance a) {
        return AmbulanceResponse.builder()
                .id(a.getId())
                .vehicleNumber(a.getVehicleNumber())
                .status(a.getStatus())
                .latitude(a.getLatitude())
                .longitude(a.getLongitude())
                .hospitalId(a.getHospital() != null ? a.getHospital().getId() : null)
                .hospitalName(a.getHospital() != null ? a.getHospital().getName() : null)
                .driverId(a.getDriver() != null ? a.getDriver().getId() : null)
                .driverName(a.getDriver() != null ? a.getDriver().getFullName() : null)
                .currentIncidentId(a.getCurrentIncident() != null
                        ? a.getCurrentIncident().getId() : null)
                .currentIncidentCode(a.getCurrentIncident() != null
                        ? a.getCurrentIncident().getIncidentCode() : null)
                .updatedAt(a.getUpdatedAt())
                .build();
    }
}
