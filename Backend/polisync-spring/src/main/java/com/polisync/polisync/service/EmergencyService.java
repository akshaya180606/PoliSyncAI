package com.polisync.polisync.service;

import com.polisync.polisync.dto.ambulance.AmbulanceResponse;
import com.polisync.polisync.dto.emergency.DispatchRequest;
import com.polisync.polisync.dto.emergency.DispatchResponse;
import com.polisync.polisync.dto.hospital.HospitalResponse;
import com.polisync.polisync.dto.incident.IncidentResponse;
import com.polisync.polisync.entity.*;
import com.polisync.polisync.exception.BadRequestException;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.*;
import com.polisync.polisync.util.GeoUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmergencyService {

    private final IncidentRepository incidentRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final HospitalRepository hospitalRepository;
    private final EmergencyDispatchRepository dispatchRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<IncidentResponse> getActiveEmergencies() {
        return incidentRepository.findAllActive().stream()
                .map(IncidentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getCriticalEmergencies() {
        return incidentRepository.findAllCriticalActive().stream()
                .map(IncidentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<DispatchResponse> getActiveDispatches() {
        return dispatchRepository.findByStatus("DISPATCHED").stream()
                .map(DispatchResponse::from).toList();
    }

    @Transactional
    public DispatchResponse dispatch(Long incidentId, DispatchRequest request, User dispatcher) {
        Incident incident = incidentRepository.findByIdAndDeletedAtIsNull(incidentId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", incidentId));

        Ambulance ambulance = ambulanceRepository.findById(request.getAmbulanceId())
                .orElseThrow(() -> new ResourceNotFoundException("Ambulance", request.getAmbulanceId()));

        if (ambulance.getStatus() != AmbulanceStatus.AVAILABLE) {
            throw new BadRequestException("Ambulance " + ambulance.getVehicleNumber()
                    + " is not available (current status: " + ambulance.getStatus() + ")");
        }

        Hospital hospital = null;
        if (request.getHospitalId() != null) {
            hospital = hospitalRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Hospital", request.getHospitalId()));
        } else if (incident.getLatitude() != null && incident.getLongitude() != null) {
            // Auto-recommend nearest hospital with capacity
            hospital = recommendNearestHospital(incident.getLatitude(), incident.getLongitude());
        }

        // Update ambulance state
        ambulance.setStatus(AmbulanceStatus.DISPATCHED);
        ambulance.setCurrentIncident(incident);
        ambulanceRepository.save(ambulance);

        // Update incident state
        incident.setStatus(IncidentStatus.DISPATCHED);
        incidentRepository.save(incident);

        // Create dispatch record
        EmergencyDispatch dispatch = EmergencyDispatch.builder()
                .incident(incident)
                .ambulance(ambulance)
                .dispatcher(dispatcher)
                .hospital(hospital)
                .status("DISPATCHED")
                .notes(request.getNotes())
                .build();
        dispatchRepository.save(dispatch);

        auditLogService.log(dispatcher, AuditAction.DISPATCH_AMBULANCE,
                "EmergencyDispatch", dispatch.getId().toString(),
                null, Map.of("incidentId", incidentId, "ambulanceId", ambulance.getId()));

        log.info("Ambulance {} dispatched to incident {} by {}",
                ambulance.getVehicleNumber(), incident.getIncidentCode(), dispatcher.getEmail());

        return DispatchResponse.from(dispatch);
    }

    @Transactional(readOnly = true)
    public HospitalResponse recommendHospital(Long incidentId) {
        Incident incident = incidentRepository.findByIdAndDeletedAtIsNull(incidentId)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", incidentId));

        if (incident.getLatitude() == null || incident.getLongitude() == null) {
            throw new BadRequestException("Incident has no location coordinates");
        }

        Hospital hospital = recommendNearestHospital(incident.getLatitude(), incident.getLongitude());
        if (hospital == null) {
            throw new ResourceNotFoundException("No available hospital found near the incident");
        }
        return HospitalResponse.from(hospital);
    }

    @Transactional(readOnly = true)
    public List<AmbulanceResponse> getAvailableAmbulances() {
        return ambulanceRepository.findByStatusAndActiveTrue(AmbulanceStatus.AVAILABLE).stream()
                .map(AmbulanceResponse::from).toList();
    }

    private Hospital recommendNearestHospital(double lat, double lng) {
        return hospitalRepository
                .findByActiveTrueAndEmergencyAvailableNot(EmergencyAvailability.FULL).stream()
                .filter(h -> h.getLatitude() != null && h.getLongitude() != null)
                .min(Comparator.comparingDouble(h ->
                        GeoUtils.distanceKm(lat, lng, h.getLatitude(), h.getLongitude())))
                .orElse(null);
    }
}
