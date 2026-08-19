package com.polisync.polisync.service;

import com.polisync.polisync.dto.hospital.HospitalResponse;
import com.polisync.polisync.dto.hospital.UpdateHospitalAvailabilityRequest;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.Hospital;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.HospitalRepository;
import com.polisync.polisync.util.GeoUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HospitalService {

    private final HospitalRepository hospitalRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<HospitalResponse> getAll() {
        return hospitalRepository.findByActiveTrue().stream()
                .map(HospitalResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public HospitalResponse getById(Long id) {
        return HospitalResponse.from(findActiveOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<HospitalResponse> getNearby(double lat, double lng, double radiusKm) {
        double[] box = GeoUtils.boundingBox(lat, lng, radiusKm);
        return hospitalRepository.findNearby(box[0], box[1], box[2], box[3]).stream()
                .sorted(Comparator.comparingDouble(h ->
                        GeoUtils.distanceKm(lat, lng, h.getLatitude(), h.getLongitude())))
                .map(HospitalResponse::from)
                .toList();
    }

    @Transactional
    public HospitalResponse updateAvailability(Long id,
                                               UpdateHospitalAvailabilityRequest request,
                                               User actor) {
        Hospital hospital = findActiveOrThrow(id);

        hospital.setEmergencyAvailable(request.getEmergencyAvailable());
        if (request.getAvailableBeds() != null)
            hospital.setAvailableBeds(request.getAvailableBeds());
        if (request.getAvailableIcuBeds() != null)
            hospital.setAvailableIcuBeds(request.getAvailableIcuBeds());
        if (request.getOxygenAvailable() != null)
            hospital.setOxygenAvailable(request.getOxygenAvailable());
        if (request.getAmbulanceFacility() != null)
            hospital.setAmbulanceFacility(request.getAmbulanceFacility());

        hospitalRepository.save(hospital);
        auditLogService.log(actor, AuditAction.UPDATE_HOSPITAL,
                "Hospital", hospital.getId().toString());
        return HospitalResponse.from(hospital);
    }

    private Hospital findActiveOrThrow(Long id) {
        Hospital h = hospitalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hospital", id));
        if (!h.isActive()) throw new ResourceNotFoundException("Hospital", id);
        return h;
    }
}
