package com.polisync.polisync.service;

import com.polisync.polisync.entity.EnvironmentRecord;
import com.polisync.polisync.entity.FloodRiskLevel;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.EnvironmentAlertRepository;
import com.polisync.polisync.repository.EnvironmentRecordRepository;
import com.polisync.polisync.repository.FloodZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class EnvironmentService {

    private final EnvironmentRecordRepository environmentRecordRepository;
    private final FloodZoneRepository floodZoneRepository;
    private final EnvironmentAlertRepository environmentAlertRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getSnapshot() {
        EnvironmentRecord latest = environmentRecordRepository.findTopByOrderByRecordedAtDesc()
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No environment data available"));

        return Map.of(
                "aqi", latest.getAqi() != null ? latest.getAqi() : 0,
                "aqiLabel", latest.getAqiLabel() != null ? latest.getAqiLabel() : "Unknown",
                "temperature", latest.getTemperature() != null ? latest.getTemperature() : 0.0,
                "humidity", latest.getHumidity() != null ? latest.getHumidity() : 0.0,
                "rainfallMm", latest.getRainfallMm() != null ? latest.getRainfallMm() : 0.0,
                "floodRisk", latest.getFloodRisk(),
                "locationName", latest.getLocationName() != null ? latest.getLocationName() : "",
                "recordedAt", latest.getRecordedAt()
        );
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getFloodZones() {
        return floodZoneRepository.findByActiveTrueOrderByRiskLevelDesc().stream()
                .map(z -> Map.<String, Object>of(
                        "id", z.getId(),
                        "zoneCode", z.getZoneCode(),
                        "name", z.getName(),
                        "latitude", z.getLatitude() != null ? z.getLatitude() : 0.0,
                        "longitude", z.getLongitude() != null ? z.getLongitude() : 0.0,
                        "riskLevel", z.getRiskLevel(),
                        "radiusMeters", z.getRadiusMeters(),
                        "description", z.getDescription() != null ? z.getDescription() : ""
                )).toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getHighRiskFloodZones() {
        return floodZoneRepository
                .findByActiveTrueAndRiskLevelIn(List.of(FloodRiskLevel.HIGH, FloodRiskLevel.CRITICAL))
                .stream().map(z -> Map.<String, Object>of(
                        "id", z.getId(),
                        "zoneCode", z.getZoneCode(),
                        "name", z.getName(),
                        "latitude", z.getLatitude() != null ? z.getLatitude() : 0.0,
                        "longitude", z.getLongitude() != null ? z.getLongitude() : 0.0,
                        "riskLevel", z.getRiskLevel(),
                        "radiusMeters", z.getRadiusMeters()
                )).toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getActiveAlerts() {
        return environmentAlertRepository.findByActiveTrueOrderByCreatedAtDesc().stream()
                .map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "message", a.getMessage(),
                        "severity", a.getSeverity(),
                        "createdAt", a.getCreatedAt()
                )).toList();
    }
}
