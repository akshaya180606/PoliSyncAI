package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.service.TrafficService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/traffic")
@RequiredArgsConstructor
@Tag(name = "Traffic", description = "Traffic zone monitoring and congestion data")
@SecurityRequirement(name = "bearerAuth")
public class TrafficController {

    private final TrafficService trafficService;

    @GetMapping
    @Operation(summary = "All traffic zones with latest congestion record")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(trafficService.getAllZonesWithLatestRecord()));
    }

    @GetMapping("/zones")
    @Operation(summary = "All traffic zone definitions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getZones() {
        return ResponseEntity.ok(ApiResponse.success(trafficService.getZones()));
    }

    @GetMapping("/zones/{zoneCode}")
    @Operation(summary = "Get a specific traffic zone with its latest record")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getZone(
            @PathVariable String zoneCode) {
        return ResponseEntity.ok(ApiResponse.success(trafficService.getZoneByCode(zoneCode)));
    }
}
