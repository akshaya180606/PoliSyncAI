package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics", description = "City-wide analytics computed from live database data")
@SecurityRequirement(name = "bearerAuth")
@PreAuthorize("hasAnyRole('CITY_COMMISSIONER','SYSTEM_ADMIN')")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    @Operation(summary = "High-level city dashboard metrics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getDashboard()));
    }

    @GetMapping("/incidents")
    @Operation(summary = "Incident breakdown by status, category, and severity")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getIncidents() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getIncidentAnalytics()));
    }

    @GetMapping("/response-time")
    @Operation(summary = "Average incident resolution time")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getResponseTime() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getResponseTimeAnalytics()));
    }

    @GetMapping("/departments")
    @Operation(summary = "Incident count per department")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getDepartments() {
        return ResponseEntity.ok(ApiResponse.success(analyticsService.getDepartmentPerformance()));
    }
}
