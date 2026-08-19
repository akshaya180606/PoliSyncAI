package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.ambulance.AmbulanceResponse;
import com.polisync.polisync.dto.ambulance.UpdateAmbulanceLocationRequest;
import com.polisync.polisync.dto.ambulance.UpdateAmbulanceStatusRequest;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.service.AmbulanceService;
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
@RequestMapping("/api/ambulances")
@RequiredArgsConstructor
@Tag(name = "Ambulances", description = "Ambulance fleet management and tracking")
@SecurityRequirement(name = "bearerAuth")
public class AmbulanceController {

    private final AmbulanceService ambulanceService;

    @GetMapping
    @Operation(summary = "List all active ambulances")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(ambulanceService.getAll()));
    }

    @GetMapping("/available")
    @Operation(summary = "List all available ambulances")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> getAvailable() {
        return ResponseEntity.ok(ApiResponse.success(ambulanceService.getAvailable()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get an ambulance by ID")
    public ResponseEntity<ApiResponse<AmbulanceResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(ambulanceService.getById(id)));
    }

    @GetMapping("/nearby")
    @Operation(summary = "Find available ambulances near a coordinate")
    public ResponseEntity<ApiResponse<List<AmbulanceResponse>>> getNearby(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "15.0") double radiusKm) {
        return ResponseEntity.ok(ApiResponse.success(
                ambulanceService.getNearbyAvailable(lat, lng, radiusKm)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update ambulance status")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN'," +
                  "'DISASTER_MANAGEMENT_OFFICER','CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<AmbulanceResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAmbulanceStatusRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                ambulanceService.updateStatus(id, request, currentUser)));
    }

    @PatchMapping("/{id}/location")
    @Operation(summary = "Update ambulance GPS location")
    @PreAuthorize("hasAnyRole('AMBULANCE_DRIVER','HOSPITAL_ADMIN'," +
                  "'DISASTER_MANAGEMENT_OFFICER','CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<AmbulanceResponse>> updateLocation(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAmbulanceLocationRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                ambulanceService.updateLocation(id, request, currentUser)));
    }
}
