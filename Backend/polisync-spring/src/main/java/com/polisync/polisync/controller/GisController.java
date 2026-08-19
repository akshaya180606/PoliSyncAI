package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.ambulance.AmbulanceResponse;
import com.polisync.polisync.dto.hospital.HospitalResponse;
import com.polisync.polisync.dto.incident.IncidentResponse;
import com.polisync.polisync.entity.*;
import com.polisync.polisync.repository.*;
import com.polisync.polisync.util.GeoUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Comparator;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/gis")
@RequiredArgsConstructor
@Tag(name = "GIS", description = "Geospatial data for map layers")
@SecurityRequirement(name = "bearerAuth")
public class GisController {

    private final IncidentRepository incidentRepository;
    private final HospitalRepository hospitalRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final TrafficZoneRepository trafficZoneRepository;
    private final TrafficRecordRepository trafficRecordRepository;
    private final FloodZoneRepository floodZoneRepository;

    @GetMapping("/incidents")
    @Operation(summary = "All active incidents with coordinates for map layer")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> incidents() {
        List<IncidentResponse> data = incidentRepository.findAllActiveWithCoordinates()
                .stream().map(IncidentResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/hospitals")
    @Operation(summary = "All active hospitals with coordinates for map layer")
    public ResponseEntity<ApiResponse<List<HospitalResponse>>> hospitals() {
        List<HospitalResponse> data = hospitalRepository.findByActiveTrue()
                .stream()
                .filter(h -> h.getLatitude() != null && h.getLongitude() != null)
                .map(HospitalResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/ambulances")
    @Operation(summary = "All active ambulances with coordinates for map layer")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> ambulances() {
        List<AmbulanceResponse> data = ambulanceRepository.findAllActiveWithCoordinates()
                .stream().map(AmbulanceResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/traffic")
    @Operation(summary = "All active traffic zones with latest congestion for map layer")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> traffic() {
        List<Map<String, Object>> data = trafficRecordRepository.findLatestPerZone().stream()
                .map(r -> Map.<String, Object>of(
                        "zoneId", r.getZone().getId(),
                        "zoneCode", r.getZone().getZoneCode(),
                        "name", r.getZone().getName(),
                        "latitude", r.getZone().getLatitude(),
                        "longitude", r.getZone().getLongitude(),
                        "congestionLevel", r.getCongestionLevel(),
                        "averageSpeedKmh", r.getAverageSpeedKmh() != null ? r.getAverageSpeedKmh() : 0,
                        "vehicleCount", r.getVehicleCount(),
                        "recordedAt", r.getRecordedAt()
                )).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/flood-zones")
    @Operation(summary = "All active flood zones for map layer")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> floodZones() {
        List<Map<String, Object>> data = floodZoneRepository.findByActiveTrueOrderByRiskLevelDesc()
                .stream().map(z -> Map.<String, Object>of(
                        "id", z.getId(),
                        "zoneCode", z.getZoneCode(),
                        "name", z.getName(),
                        "latitude", z.getLatitude(),
                        "longitude", z.getLongitude(),
                        "riskLevel", z.getRiskLevel(),
                        "radiusMeters", z.getRadiusMeters()
                )).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/nearby/hospitals")
    @Operation(summary = "Hospitals near a coordinate")
    public ResponseEntity<ApiResponse<List<HospitalResponse>>> nearbyHospitals(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "10.0") double radiusKm) {
        double[] box = GeoUtils.boundingBox(lat, lng, radiusKm);
        List<HospitalResponse> data = hospitalRepository.findNearby(box[0], box[1], box[2], box[3])
                .stream()
                .sorted(Comparator.comparingDouble(h ->
                        GeoUtils.distanceKm(lat, lng, h.getLatitude(), h.getLongitude())))
                .map(HospitalResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }

    @GetMapping("/nearby/ambulances")
    @Operation(summary = "Available ambulances near a coordinate")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> nearbyAmbulances(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "15.0") double radiusKm) {
        double[] box = GeoUtils.boundingBox(lat, lng, radiusKm);
        List<AmbulanceResponse> data = ambulanceRepository
                .findAvailableNearby(box[0], box[1], box[2], box[3]).stream()
                .filter(a -> a.getLatitude() != null && a.getLongitude() != null)
                .sorted(Comparator.comparingDouble(a ->
                        GeoUtils.distanceKm(lat, lng, a.getLatitude(), a.getLongitude())))
                .map(AmbulanceResponse::from).toList();
        return ResponseEntity.ok(ApiResponse.success(data));
    }
}
