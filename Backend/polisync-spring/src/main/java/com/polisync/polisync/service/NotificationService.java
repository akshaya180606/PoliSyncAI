package com.polisync.polisync.service;

import com.polisync.polisync.entity.*;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.IncidentRepository;
import com.polisync.polisync.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final IncidentRepository incidentRepository;

    @Transactional(readOnly = true)
    public Page<Map<String, Object>> getForUser(User user, Pageable pageable) {
        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.getId(), pageable)
                .map(this::toMap);
    }

    @Transactional(readOnly = true)
    public long countUnread(User user) {
        return notificationRepository.countByUserIdAndReadFalse(user.getId());
    }

    @Transactional
    public void markRead(Long notificationId, User user) {
        Notification n = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", notificationId));
        if (n.getUser() != null && !n.getUser().getId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification", notificationId);
        }
        n.setRead(true);
        notificationRepository.save(n);
    }

    @Transactional
    public void markAllRead(User user) {
        notificationRepository.markAllReadByUserId(user.getId());
    }

    @Transactional
    public void delete(Long notificationId, User user) {
        notificationRepository.deleteByIdAndUserId(notificationId, user.getId());
    }

    @Transactional
    public Notification createForUser(User user, String title, String message,
                                      NotificationType type, IncidentSeverity severity,
                                      Long incidentId) {
        Incident incident = null;
        if (incidentId != null) {
            incident = incidentRepository.findById(incidentId).orElse(null);
        }
        Notification n = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .severity(severity)
                .incident(incident)
                .broadcast(false)
                .build();
        return notificationRepository.save(n);
    }

    @Transactional
    public Notification broadcast(String title, String message,
                                  NotificationType type, IncidentSeverity severity) {
        Notification n = Notification.builder()
                .title(title)
                .message(message)
                .type(type)
                .severity(severity)
                .broadcast(true)
                .build();
        return notificationRepository.save(n);
    }

    private Map<String, Object> toMap(Notification n) {
        return Map.of(
                "id", n.getId(),
                "title", n.getTitle(),
                "message", n.getMessage(),
                "type", n.getType(),
                "severity", n.getSeverity(),
                "read", n.isRead(),
                "broadcast", n.isBroadcast(),
                "incidentId", n.getIncident() != null ? n.getIncident().getId() : "",
                "createdAt", n.getCreatedAt()
        );
    }
}
