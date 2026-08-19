package com.polisync.polisync.dto.emergency;

import com.polisync.polisync.entity.EmergencyDispatch;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class DispatchResponse {

    private Long id;
    private Long incidentId;
    private String incidentCode;
    private Long ambulanceId;
    private String ambulanceVehicleNumber;
    private Long hospitalId;
    private String hospitalName;
    private Long dispatcherId;
    private String dispatcherName;
    private String status;
    private Instant dispatchTime;
    private Instant arrivalTime;
    private Instant hospitalArrivalTime;
    private String notes;

    public static DispatchResponse from(EmergencyDispatch d) {
        return DispatchResponse.builder()
                .id(d.getId())
                .incidentId(d.getIncident().getId())
                .incidentCode(d.getIncident().getIncidentCode())
                .ambulanceId(d.getAmbulance() != null ? d.getAmbulance().getId() : null)
                .ambulanceVehicleNumber(d.getAmbulance() != null
                        ? d.getAmbulance().getVehicleNumber() : null)
                .hospitalId(d.getHospital() != null ? d.getHospital().getId() : null)
                .hospitalName(d.getHospital() != null ? d.getHospital().getName() : null)
                .dispatcherId(d.getDispatcher() != null ? d.getDispatcher().getId() : null)
                .dispatcherName(d.getDispatcher() != null
                        ? d.getDispatcher().getFullName() : null)
                .status(d.getStatus())
                .dispatchTime(d.getDispatchTime())
                .arrivalTime(d.getArrivalTime())
                .hospitalArrivalTime(d.getHospitalArrivalTime())
                .notes(d.getNotes())
                .build();
    }
}
