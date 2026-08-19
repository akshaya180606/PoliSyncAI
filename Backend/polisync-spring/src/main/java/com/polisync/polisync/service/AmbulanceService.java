package com.polisync.polisync.service;

import com.polisync.polisync.dto.ambulance.AmbulanceResponse;
import com.polisync.polisync.dto.ambulance.UpdateAmbulanceLocationRequest;
import com.polisync.polisync.dto.ambulance.UpdateAmbulanceStatusRequest;
import com.polisync.polisync.entity.Ambulance;
import com.polisync.polisync.entity.AmbulanceStatus;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.AmbulanceRepository;
import com.polisync.polisync.util.GeoUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AmbulanceService {

    private final AmbulanceRepository ambulanceRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<AmbulanceResponse> getAll() {
        return ambulanceRepository.findByActiveTrueOrderByStatusAsc().stream()
                .map(AmbulanceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<AmbulanceResponse> getAvailable() {
        return ambulanceRepository.findByStatusAndActiveTrue(AmbulanceStatus.AVAILABLE).stream()
                .map(AmbulanceResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public AmbulanceResponse getById(Long id) {
        return AmbulanceResponse.from(findActiveOrThrow(id));
    }

    @Transactional(readOnly = true)
    public List<AmbulanceResponse> getNearbyAvailable(double lat, double lng, double radiusKm) {
        double[] box = GeoUtils.boundingBox(lat, lng, radiusKm);
        return ambulanceRepository.findAvailableNearby(box[0], box[1], box[2], box[3]).stream()
                .filter(a -> a.getLatitude() != null && a.getLongitude() != null)
                .sorted(Comparator.comparingDouble(a ->
                        GeoUtils.distanceKm(lat, lng, a.getLatitude(), a.getLongitude())))
                .map(AmbulanceResponse::from)
                .toList();
    }

    @Transactional
    public AmbulanceResponse updateStatus(Long id, UpdateAmbulanceStatusRequest request,
                                          User actor) {
        Ambulance ambulance = findActiveOrThrow(id);
        ambulance.setStatus(request.getStatus());
        ambulanceRepository.save(ambulance);
        auditLogService.log(actor, AuditAction.UPDATE_AMBULANCE,
                "Ambulance", ambulance.getId().toString());
        return AmbulanceResponse.from(ambulance);
    }

    @Transactional
    public AmbulanceResponse updateLocation(Long id, UpdateAmbulanceLocationRequest request,
                                            User actor) {
        Ambulance ambulance = findActiveOrThrow(id);
        ambulance.setLatitude(request.getLatitude());
        ambulance.setLongitude(request.getLongitude());
        ambulanceRepository.save(ambulance);
        return AmbulanceResponse.from(ambulance);
    }

    private Ambulance findActiveOrThrow(Long id) {
        Ambulance a = ambulanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ambulance", id));
        if (!a.isActive()) throw new ResourceNotFoundException("Ambulance", id);
        return a;
    }
}
