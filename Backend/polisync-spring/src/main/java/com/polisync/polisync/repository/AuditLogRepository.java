package com.polisync.polisync.repository;

import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    List<AuditLog> findByActorIdOrderByCreatedAtDesc(Long actorId);

    Page<AuditLog> findByActionOrderByCreatedAtDesc(AuditAction action, Pageable pageable);

    List<AuditLog> findByResourceAndResourceIdOrderByCreatedAtDesc(String resource, String resourceId);

    @Query("SELECT al FROM AuditLog al WHERE al.createdAt >= :since ORDER BY al.createdAt DESC")
    Page<AuditLog> findSince(@Param("since") Instant since, Pageable pageable);

    @Query("SELECT al FROM AuditLog al WHERE " +
           "(:actorEmail IS NULL OR al.actorEmail = :actorEmail) AND " +
           "(:action IS NULL OR al.action = :action) AND " +
           "(:resource IS NULL OR al.resource = :resource) " +
           "ORDER BY al.createdAt DESC")
    Page<AuditLog> findFiltered(
            @Param("actorEmail") String actorEmail,
            @Param("action") AuditAction action,
            @Param("resource") String resource,
            Pageable pageable);
}
