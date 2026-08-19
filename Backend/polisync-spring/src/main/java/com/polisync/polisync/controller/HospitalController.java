package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.hospital.HospitalResponse;
import com.polisync.polisync.dto.hospital.UpdateHospitalAvailabilityRequest;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.service.HospitalService;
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
@RequestMapping("/api/hospitals")
@RequiredArgsConstructor
@Tag(name = "Hospitals", description = "Hospital information and availability management")
@SecurityRequirement(name = "bearerAuth")
public class HospitalController {

    private final HospitalService hospitalService;

    @GetMapping
    @Operation(summary = "List all active hospitals")
    public ResponseEntity<ApiResponse<List<HospitalResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getAll()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a hospital by ID")
    public ResponseEntity<ApiResponse<HospitalResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(hospitalService.getById(id)));
    }

    @GetMapping("/nearby")
    @Operation(summary = "Find hospitals near a coordinate within a radius")
    public ResponseEntity<ApiResponse<List<HospitalResponse>>> getNearby(
            @RequestParam double lat,
            @RequestParam double lng,
            @RequestParam(defaultValue = "10.0") double radiusKm) {
        return ResponseEntity.ok(ApiResponse.success(
                hospitalService.getNearby(lat, lng, radiusKm)));
    }

    @PatchMapping("/{id}/availability")
    @Operation(summary = "Update hospital bed and emergency availability")
    @PreAuthorize("hasAnyRole('HOSPITAL_ADMIN','CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<HospitalResponse>> updateAvailability(
            @PathVariable Long id,
            @Valid @RequestBody UpdateHospitalAvailabilityRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                hospitalService.updateAvailability(id, request, currentUser)));
    }
}
