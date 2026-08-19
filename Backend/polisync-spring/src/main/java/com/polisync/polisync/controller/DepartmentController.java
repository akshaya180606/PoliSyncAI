package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.department.DepartmentRequest;
import com.polisync.polisync.dto.department.DepartmentResponse;
import com.polisync.polisync.entity.DepartmentCode;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.service.DepartmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
@Tag(name = "Departments", description = "City department directory and management")
@SecurityRequirement(name = "bearerAuth")
public class DepartmentController {

    private final DepartmentService departmentService;

    @GetMapping
    @Operation(summary = "List departments")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getAll(
            @RequestParam(defaultValue = "false") boolean includeInactive) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getAll(includeInactive)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a department by ID")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getById(id)));
    }

    @GetMapping("/code/{code}")
    @Operation(summary = "Get a department by its code")
    public ResponseEntity<ApiResponse<DepartmentResponse>> getByCode(
            @PathVariable DepartmentCode code) {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getByCode(code)));
    }

    @PostMapping
    @Operation(summary = "Create a department")
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentResponse>> create(
            @Valid @RequestBody DepartmentRequest request,
            @AuthenticationPrincipal User currentUser) {
        DepartmentResponse created = departmentService.create(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Department created", created));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a department")
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody DepartmentRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("Department updated",
                departmentService.update(id, request, currentUser)));
    }

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activate a department")
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentResponse>> activate(
            @PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("Department activated",
                departmentService.setActive(id, true, currentUser)));
    }

    @PatchMapping("/{id}/deactivate")
    @Operation(summary = "Deactivate a department")
    @PreAuthorize("hasRole('SYSTEM_ADMIN')")
    public ResponseEntity<ApiResponse<DepartmentResponse>> deactivate(
            @PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("Department deactivated",
                departmentService.setActive(id, false, currentUser)));
    }
}
