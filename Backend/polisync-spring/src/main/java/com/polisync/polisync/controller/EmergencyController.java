package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.ambulance.AmbulanceResponse;
import com.polisync.polisync.dto.emergency.DispatchRequest;
import com.polisync.polisync.dto.emergency.DispatchResponse;
import com.polisync.polisync.dto.hospital.HospitalResponse;
import com.polisync.polisync.dto.incident.IncidentResponse;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.service.EmergencyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emergency")
@RequiredArgsConstructor
@Tag(name = "Emergency", description = "Emergency coordination and ambulance dispatch")
@SecurityRequirement(name = "bearerAuth")
public class EmergencyController {

    private final EmergencyService emergencyService;

    @GetMapping("/active")
    @Operation(summary = "Get all active emergencies")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getActive() {
        return ResponseEntity.ok(ApiResponse.success(emergencyService.getActiveEmergencies()));
    }

    @GetMapping("/critical")
    @Operation(summary = "Get all critical active emergencies")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getCritical() {
        return ResponseEntity.ok(ApiResponse.success(emergencyService.getCriticalEmergencies()));
    }

    @GetMapping("/dispatches")
    @Operation(summary = "Get all active dispatches")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<List<DispatchResponse>>> getActiveDispatches() {
        return ResponseEntity.ok(ApiResponse.success(emergencyService.getActiveDispatches()));
    }

    @GetMapping("/ambulances/available")
    @Operation(summary = "Get all available ambulances for dispatch")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> getAvailableAmbulances() {
        return ResponseEntity.ok(ApiResponse.success(emergencyService.getAvailableAmbulances()));
    }

    @PostMapping("/{incidentId}/dispatch")
    @Operation(summary = "Dispatch an ambulance to an incident")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<DispatchResponse>> dispatch(
            @PathVariable Long incidentId,
            @Valid @RequestBody DispatchRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                "Ambulance dispatched successfully",
                emergencyService.dispatch(incidentId, request, currentUser)));
    }

    @GetMapping("/{incidentId}/recommend-hospital")
    @Operation(summary = "Recommend the nearest available hospital for an incident")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<HospitalResponse>> recommendHospital(
            @PathVariable Long incidentId) {
        return ResponseEntity.ok(ApiResponse.success(
                emergencyService.recommendHospital(incidentId)));
    }
}
