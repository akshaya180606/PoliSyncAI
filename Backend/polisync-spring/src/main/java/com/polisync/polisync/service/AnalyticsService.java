package com.polisync.polisync.service;

import com.polisync.polisync.entity.AmbulanceStatus;
import com.polisync.polisync.entity.EmergencyAvailability;
import com.polisync.polisync.entity.IncidentStatus;
import com.polisync.polisync.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final IncidentRepository incidentRepository;
    private final HospitalRepository hospitalRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboard() {
        Map<String, Object> dashboard = new HashMap<>();

        // Incident counts
        dashboard.put("totalIncidents", incidentRepository.countByDeletedAtIsNull());
        dashboard.put("activeIncidents",
                incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.REPORTED)
                + incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.AI_ANALYZED)
                + incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.ASSIGNED)
                + incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.IN_PROGRESS)
                + incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.DISPATCHED));
        dashboard.put("resolvedIncidents",
                incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.RESOLVED));

        // Ambulance counts
        dashboard.put("availableAmbulances",
                ambulanceRepository.countByStatusAndActiveTrue(AmbulanceStatus.AVAILABLE));
        dashboard.put("dispatchedAmbulances",
                ambulanceRepository.countByStatusAndActiveTrue(AmbulanceStatus.DISPATCHED));

        // Hospital capacity
        dashboard.put("totalAvailableBeds", hospitalRepository.sumAvailableBeds());
        dashboard.put("totalAvailableIcuBeds", hospitalRepository.sumAvailableIcuBeds());
        dashboard.put("hospitalsAtCapacity",
                hospitalRepository.findByActiveTrue().stream()
                        .filter(h -> h.getEmergencyAvailable() == EmergencyAvailability.FULL)
                        .count());

        // Average resolution time
        Double avgSeconds = incidentRepository.avgResolutionTimeSeconds();
        dashboard.put("avgResolutionTimeMinutes",
                avgSeconds != null ? Math.round(avgSeconds / 60.0) : 0);

        return dashboard;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getIncidentAnalytics() {
        Map<String, Object> result = new HashMap<>();

        // By status
        Map<String, Long> byStatus = incidentRepository.countByStatus().stream()
                .collect(Collectors.toMap(
                        row -> row[0].toString(),
                        row -> (Long) row[1]));
        result.put("byStatus", byStatus);

        // By category
        Map<String, Long> byCategory = incidentRepository.countByCategory().stream()
                .collect(Collectors.toMap(
                        row -> row[0].toString(),
                        row -> (Long) row[1]));
        result.put("byCategory", byCategory);

        // By severity
        Map<String, Long> bySeverity = incidentRepository.countBySeverity().stream()
                .collect(Collectors.toMap(
                        row -> row[0].toString(),
                        row -> (Long) row[1]));
        result.put("bySeverity", bySeverity);

        // Average resolution time
        Double avgSeconds = incidentRepository.avgResolutionTimeSeconds();
        result.put("avgResolutionTimeMinutes",
                avgSeconds != null ? Math.round(avgSeconds / 60.0) : 0);

        return result;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getDepartmentPerformance() {
        return incidentRepository.countByDepartment().stream()
                .map(row -> Map.<String, Object>of(
                        "department", row[0].toString(),
                        "totalIncidents", row[1]
                )).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getResponseTimeAnalytics() {
        Double avgSeconds = incidentRepository.avgResolutionTimeSeconds();
        return Map.of(
                "avgResolutionTimeMinutes", avgSeconds != null ? Math.round(avgSeconds / 60.0) : 0,
                "resolvedCount", incidentRepository.countByStatusAndDeletedAtIsNull(IncidentStatus.RESOLVED)
        );
    }
}
