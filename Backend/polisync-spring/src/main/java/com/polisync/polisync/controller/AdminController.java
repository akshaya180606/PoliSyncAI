package com.polisync.polisync.controller;

import com.polisync.polisync.dto.ApiResponse;
import com.polisync.polisync.dto.admin.ChangeRoleRequest;
import com.polisync.polisync.dto.admin.CreateUserRequest;
import com.polisync.polisync.dto.department.DepartmentResponse;
import com.polisync.polisync.dto.user.UserResponse;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import com.polisync.polisync.service.AdminService;
import com.polisync.polisync.service.DepartmentService;
import com.polisync.polisync.service.SystemHealthService;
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
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SYSTEM_ADMIN')")
@Tag(name = "Admin", description = "User management, audit logs and system health")
@SecurityRequirement(name = "bearerAuth")
public class AdminController {

    private final AdminService adminService;
    private final DepartmentService departmentService;
    private final SystemHealthService systemHealthService;

    @GetMapping("/users")
    @Operation(summary = "List users, optionally filtered by role and department")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getUsers(
            @RequestParam(required = false) UserRole role,
            @RequestParam(required = false) Long departmentId,
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                adminService.getAllUsers(role, departmentId, pageable)));
    }

    @PostMapping("/users")
    @Operation(summary = "Create a user")
    public ResponseEntity<ApiResponse<UserResponse>> createUser(
            @Valid @RequestBody CreateUserRequest request,
            @AuthenticationPrincipal User currentUser) {
        UserResponse created = adminService.createUser(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User created", created));
    }

    @PatchMapping("/users/{id}/activate")
    @Operation(summary = "Activate a user account")
    public ResponseEntity<ApiResponse<UserResponse>> activateUser(
            @PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("User activated",
                adminService.activateUser(id, currentUser)));
    }

    @PatchMapping("/users/{id}/deactivate")
    @Operation(summary = "Deactivate a user account")
    public ResponseEntity<ApiResponse<UserResponse>> deactivateUser(
            @PathVariable Long id, @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("User deactivated",
                adminService.deactivateUser(id, currentUser)));
    }

    @PatchMapping("/users/{id}/role")
    @Operation(summary = "Change a user's role")
    public ResponseEntity<ApiResponse<UserResponse>> changeRole(
            @PathVariable Long id,
            @Valid @RequestBody ChangeRoleRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.success("Role updated",
                adminService.changeRole(id, request.getRole(), currentUser)));
    }

    @GetMapping("/roles")
    @Operation(summary = "List the roles supported by the system")
    public ResponseEntity<ApiResponse<List<UserRole>>> getRoles() {
        return ResponseEntity.ok(ApiResponse.success(List.of(UserRole.values())));
    }

    @GetMapping("/departments")
    @Operation(summary = "List all departments, including inactive ones")
    public ResponseEntity<ApiResponse<List<DepartmentResponse>>> getDepartments() {
        return ResponseEntity.ok(ApiResponse.success(departmentService.getAll(true)));
    }

    @GetMapping("/audit-logs")
    @Operation(summary = "Query the audit trail")
    public ResponseEntity<ApiResponse<Page<Map<String, Object>>>> getAuditLogs(
            @RequestParam(required = false) String actorEmail,
            @RequestParam(required = false) AuditAction action,
            @RequestParam(required = false) String resource,
            @PageableDefault(size = 50) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(
                adminService.getAuditLogs(actorEmail, action, resource, pageable)));
    }

    @GetMapping("/system-health")
    @Operation(summary = "Detailed system, database and JVM health")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSystemHealth() {
        return ResponseEntity.ok(ApiResponse.success(systemHealthService.detailedHealth()));
    }
}
