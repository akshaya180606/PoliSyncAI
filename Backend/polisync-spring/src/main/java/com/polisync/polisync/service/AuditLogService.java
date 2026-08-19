package com.polisync.polisync.service;

import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.AuditLog;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    /**
     * Persists an audit event asynchronously so it never blocks the main request.
     * Uses REQUIRES_NEW so a failure here does not roll back the caller's transaction.
     */
    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(User actor, AuditAction action, String resource,
                    String resourceId, String ipAddress, Map<String, Object> metadata) {
        AuditLog entry = AuditLog.builder()
                .actor(actor)
                .actorEmail(actor != null ? actor.getEmail() : "system")
                .action(action)
                .resource(resource)
                .resourceId(resourceId)
                .ipAddress(ipAddress)
                .metadata(metadata)
                .build();
        auditLogRepository.save(entry);
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void log(User actor, AuditAction action, String resource, String resourceId) {
        log(actor, action, resource, resourceId, null, null);
    }

    @Async
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logSystem(AuditAction action, String resource, String resourceId,
                          Map<String, Object> metadata) {
        AuditLog entry = AuditLog.builder()
                .actorEmail("system")
                .action(action)
                .resource(resource)
                .resourceId(resourceId)
                .metadata(metadata)
                .build();
        auditLogRepository.save(entry);
    }
}
