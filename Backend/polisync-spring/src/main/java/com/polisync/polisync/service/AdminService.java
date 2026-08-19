package com.polisync.polisync.service;

import com.polisync.polisync.dto.user.UserResponse;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.AuditLog;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.AuditLogRepository;
import com.polisync.polisync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public Page<UserResponse> getAllUsers(UserRole role, Long departmentId, Pageable pageable) {
        return userRepository.findFiltered(role, departmentId, pageable)
                .map(UserResponse::from);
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
        return Map.of(
                "id", log.getId(),
                "actorEmail", log.getActorEmail() != null ? log.getActorEmail() : "",
                "action", log.getAction(),
                "resource", log.getResource() != null ? log.getResource() : "",
                "resourceId", log.getResourceId() != null ? log.getResourceId() : "",
                "ipAddress", log.getIpAddress() != null ? log.getIpAddress() : "",
                "createdAt", log.getCreatedAt()
        );
    }
}
