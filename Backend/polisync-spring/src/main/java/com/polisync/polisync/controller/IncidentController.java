package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.incident.*;
import com.polisync.polisync.entity.*;
import com.polisync.polisync.service.IncidentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incidents")
@RequiredArgsConstructor
@Tag(name = "Incidents", description = "Incident reporting and management")
@SecurityRequirement(name = "bearerAuth")
public class IncidentController {

    private final IncidentService incidentService;

    @PostMapping
    @Operation(summary = "Report a new incident")
    public ResponseEntity<ApiResponse<IncidentResponse>> create(
            @Valid @RequestBody CreateIncidentRequest request,
            @AuthenticationPrincipal User currentUser) {
        IncidentResponse response = incidentService.create(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Incident reported successfully", response));
    }

    @GetMapping
    @Operation(summary = "List all incidents with optional filters")
    public ResponseEntity<ApiResponse<Page<IncidentResponse>>> getAll(
            @RequestParam(required = false) IncidentStatus status,
            @RequestParam(required = false) IncidentSeverity severity,
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) Long departmentId,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.getAll(status, severity, category, departmentId, pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single incident by ID")
    public ResponseEntity<ApiResponse<IncidentResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(incidentService.getById(id)));
    }

    @GetMapping("/my")
    @Operation(summary = "Get incidents reported by the current user")
    public ResponseEntity<ApiResponse<Page<IncidentResponse>>> getMyIncidents(
            @AuthenticationPrincipal User currentUser,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.getMyIncidents(currentUser, pageable)));
    }

    @GetMapping("/active")
    @Operation(summary = "Get all active (non-resolved) incidents")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getActive() {
        return ResponseEntity.ok(ApiResponse.success(incidentService.getActive()));
    }

    @GetMapping("/critical")
    @Operation(summary = "Get all critical active incidents")
    public ResponseEntity<ApiResponse<List<IncidentResponse>>> getCritical() {
        return ResponseEntity.ok(ApiResponse.success(incidentService.getCritical()));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update incident details")
    @PreAuthorize("hasAnyRole('POLICE_OFFICER','TRAFFIC_OFFICER','MUNICIPAL_OFFICER'," +
                  "'HOSPITAL_ADMIN','ENVIRONMENTAL_OFFICER','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<IncidentResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateIncidentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.update(id, request, currentUser)));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update incident status")
    @PreAuthorize("hasAnyRole('POLICE_OFFICER','TRAFFIC_OFFICER','MUNICIPAL_OFFICER'," +
                  "'HOSPITAL_ADMIN','ENVIRONMENTAL_OFFICER','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<IncidentResponse>> patchStatus(
            @PathVariable Long id,
            @Valid @RequestBody PatchStatusRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.patchStatus(id, request, currentUser)));
    }

    @PatchMapping("/{id}/assign")
    @Operation(summary = "Assign incident to a department and/or officer")
    @PreAuthorize("hasAnyRole('POLICE_OFFICER','TRAFFIC_OFFICER','MUNICIPAL_OFFICER'," +
                  "'HOSPITAL_ADMIN','ENVIRONMENTAL_OFFICER','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<IncidentResponse>> assign(
            @PathVariable Long id,
            @Valid @RequestBody AssignIncidentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.assign(id, request, currentUser)));
    }

    @PostMapping("/{id}/notes")
    @Operation(summary = "Add an officer note to an incident")
    @PreAuthorize("hasAnyRole('POLICE_OFFICER','TRAFFIC_OFFICER','MUNICIPAL_OFFICER'," +
                  "'HOSPITAL_ADMIN','ENVIRONMENTAL_OFFICER','DISASTER_MANAGEMENT_OFFICER'," +
                  "'CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<IncidentResponse>> addNote(
            @PathVariable Long id,
            @RequestBody String note,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success(
                incidentService.addNote(id, note, currentUser)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Soft-delete an incident")
    @PreAuthorize("hasAnyRole('CITY_COMMISSIONER','SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        incidentService.softDelete(id, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Incident deleted"));
    }
}
