package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.service.EnvironmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/environment")
@RequiredArgsConstructor
@Tag(name = "Environment", description = "Environmental monitoring — AQI, weather, flood risk")
@SecurityRequirement(name = "bearerAuth")
public class EnvironmentController {

    private final EnvironmentService environmentService;

    @GetMapping
    @Operation(summary = "Latest environment snapshot")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSnapshot() {
        return ResponseEntity.ok(ApiResponse.success(environmentService.getSnapshot()));
    }

    @GetMapping("/aqi")
    @Operation(summary = "Latest AQI and air quality data")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAqi() {
        return ResponseEntity.ok(ApiResponse.success(environmentService.getSnapshot()));
    }

    @GetMapping("/flood-risk")
    @Operation(summary = "All active flood zones")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getFloodZones() {
        return ResponseEntity.ok(ApiResponse.success(environmentService.getFloodZones()));
    }

    @GetMapping("/flood-risk/high")
    @Operation(summary = "High and critical risk flood zones only")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getHighRiskZones() {
        return ResponseEntity.ok(ApiResponse.success(environmentService.getHighRiskFloodZones()));
    }

    @GetMapping("/alerts")
    @Operation(summary = "Active environmental alerts")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAlerts() {
        return ResponseEntity.ok(ApiResponse.success(environmentService.getActiveAlerts()));
    }
}
