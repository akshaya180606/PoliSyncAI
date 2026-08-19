package com.polisync.polisync.service;

import com.polisync.polisync.dto.admin.CreateUserRequest;
import com.polisync.polisync.dto.user.UserResponse;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.AuditLog;
import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import com.polisync.polisync.exception.ConflictException;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.AuditLogRepository;
import com.polisync.polisync.repository.DepartmentRepository;
import com.polisync.polisync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(UserRole role, Long departmentId, Pageable pageable) {
        return userRepository.findFiltered(role, departmentId, pageable)
                .map(UserResponse::from);
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request, User actor) {
        String email = request.getEmail().toLowerCase().trim();
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email already registered: " + email);
        }

        User user = User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(email)
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(request.getRole())
                .active(true)
                .build();

        if (request.getDepartmentId() != null) {
            Department department = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department",
                            request.getDepartmentId()));
            user.setDepartment(department);
        }

        User saved = userRepository.save(user);
        auditLogService.log(actor, AuditAction.CREATE_USER, "User", saved.getId().toString(),
                null, Map.of("email", saved.getEmail(), "role", saved.getRole().name()));
        return UserResponse.from(saved);
    }

    @Transactional
    public UserResponse deactivateUser(Long id, User actor) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setActive(false);
        userRepository.save(user);
        auditLogService.log(actor, AuditAction.UPDATE_USER, "User", id.toString(),
                null, Map.of("action", "deactivate"));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse activateUser(Long id, User actor) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        user.setActive(true);
        userRepository.save(user);
        auditLogService.log(actor, AuditAction.UPDATE_USER, "User", id.toString(),
                null, Map.of("action", "activate"));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse changeRole(Long id, UserRole newRole, User actor) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", id));
        UserRole oldRole = user.getRole();
        user.setRole(newRole);
        userRepository.save(user);
        auditLogService.log(actor, AuditAction.CHANGE_ROLE, "User", id.toString(),
                null, Map.of("oldRole", oldRole.name(), "newRole", newRole.name()));
        return UserResponse.from(user);
    }

    @Transactional(readOnly = true)
    public Page<Map<String, Object>> getAuditLogs(String actorEmail, AuditAction action,
                                                   String resource, Pageable pageable) {
        return auditLogRepository.findFiltered(actorEmail, action, resource, pageable)
                .map(this::auditToMap);
    }

    private Map<String, Object> auditToMap(AuditLog log) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", log.getId());
        map.put("actorEmail", log.getActorEmail() != null ? log.getActorEmail() : "");
        map.put("action", log.getAction());
        map.put("resource", log.getResource() != null ? log.getResource() : "");
        map.put("resourceId", log.getResourceId() != null ? log.getResourceId() : "");
        map.put("ipAddress", log.getIpAddress() != null ? log.getIpAddress() : "");
        if (log.getMetadata() != null) {
            map.put("metadata", log.getMetadata());
        }
        map.put("createdAt", log.getCreatedAt());
        return map;
    }
}
