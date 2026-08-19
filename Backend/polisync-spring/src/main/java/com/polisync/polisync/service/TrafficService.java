package com.polisync.polisync.service;

import com.polisync.polisync.entity.TrafficRecord;
import com.polisync.polisync.entity.TrafficZone;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.TrafficRecordRepository;
import com.polisync.polisync.repository.TrafficZoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TrafficService {

    private final TrafficZoneRepository trafficZoneRepository;
    private final TrafficRecordRepository trafficRecordRepository;

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllZonesWithLatestRecord() {
        return trafficRecordRepository.findLatestPerZone().stream()
                .map(this::toZoneMap).toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getZones() {
        return trafficZoneRepository.findByActiveTrueOrderByZoneCodeAsc().stream()
                .map(z -> Map.<String, Object>of(
                        "id", z.getId(),
                        "zoneCode", z.getZoneCode(),
                        "name", z.getName(),
                        "latitude", z.getLatitude() != null ? z.getLatitude() : 0.0,
                        "longitude", z.getLongitude() != null ? z.getLongitude() : 0.0,
                        "description", z.getDescription() != null ? z.getDescription() : ""
                )).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getZoneByCode(String zoneCode) {
        TrafficZone zone = trafficZoneRepository.findByZoneCode(zoneCode)
                .orElseThrow(() -> new ResourceNotFoundException("TrafficZone", zoneCode));
        Optional<TrafficRecord> latest = trafficRecordRepository
                .findTopByZoneOrderByRecordedAtDesc(zone);
        return latest.map(this::toZoneMap)
                .orElse(Map.of("zoneCode", zoneCode, "name", zone.getName(),
                               "message", "No traffic records available"));
    }

    private Map<String, Object> toZoneMap(TrafficRecord r) {
        TrafficZone zone = r.getZone();
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("zoneId", zone.getId());
        map.put("zoneCode", zone.getZoneCode());
        map.put("name", zone.getName());
        map.put("latitude", zone.getLatitude() != null ? zone.getLatitude() : 0.0);
        map.put("longitude", zone.getLongitude() != null ? zone.getLongitude() : 0.0);
        map.put("congestionLevel", r.getCongestionLevel());
        map.put("averageSpeedKmh", r.getAverageSpeedKmh() != null ? r.getAverageSpeedKmh() : 0.0);
        map.put("vehicleCount", r.getVehicleCount());
        map.put("predicted15min", r.getPredicted15min() != null ? r.getPredicted15min() : "N/A");
        map.put("predicted30min", r.getPredicted30min() != null ? r.getPredicted30min() : "N/A");
        map.put("predicted60min", r.getPredicted60min() != null ? r.getPredicted60min() : "N/A");
        map.put("recordedAt", r.getRecordedAt());
        return map;
    }
}
