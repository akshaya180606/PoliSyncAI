package com.polisync.polisync.repository;

import com.polisync.polisync.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface IncidentRepository extends JpaRepository<Incident, Long> {

    // Always exclude soft-deleted records
    Optional<Incident> findByIdAndDeletedAtIsNull(Long id);

    Optional<Incident> findByIncidentCodeAndDeletedAtIsNull(String incidentCode);

    // Citizen: my incidents
    Page<Incident> findByReportedByAndDeletedAtIsNull(User reportedBy, Pageable pageable);

    // Active (not resolved/rejected/deleted)
    @Query("SELECT i FROM Incident i WHERE i.deletedAt IS NULL AND i.status NOT IN " +
           "('RESOLVED', 'REJECTED') ORDER BY i.createdAt DESC")
    List<Incident> findAllActive();

    // Critical active incidents
    @Query("SELECT i FROM Incident i WHERE i.deletedAt IS NULL AND i.severity = 'CRITICAL' " +
           "AND i.status NOT IN ('RESOLVED', 'REJECTED') ORDER BY i.createdAt DESC")
    List<Incident> findAllCriticalActive();

    // Filtered list for officers/admin
    @Query("SELECT i FROM Incident i WHERE i.deletedAt IS NULL AND " +
           "(:status IS NULL OR i.status = :status) AND " +
           "(:severity IS NULL OR i.severity = :severity) AND " +
           "(:category IS NULL OR i.category = :category) AND " +
           "(:departmentId IS NULL OR i.assignedDepartment.id = :departmentId)")
    Page<Incident> findFiltered(
            @Param("status") IncidentStatus status,
            @Param("severity") IncidentSeverity severity,
            @Param("category") IncidentCategory category,
            @Param("departmentId") Long departmentId,
            Pageable pageable);

    // GIS: all active with coordinates
    @Query("SELECT i FROM Incident i WHERE i.deletedAt IS NULL AND " +
           "i.latitude IS NOT NULL AND i.longitude IS NOT NULL AND " +
           "i.status NOT IN ('RESOLVED', 'REJECTED')")
    List<Incident> findAllActiveWithCoordinates();

    // Analytics: count by status
    @Query("SELECT i.status, COUNT(i) FROM Incident i WHERE i.deletedAt IS NULL GROUP BY i.status")
    List<Object[]> countByStatus();

    // Analytics: count by category
    @Query("SELECT i.category, COUNT(i) FROM Incident i WHERE i.deletedAt IS NULL GROUP BY i.category")
    List<Object[]> countByCategory();

    // Analytics: count by severity
    @Query("SELECT i.severity, COUNT(i) FROM Incident i WHERE i.deletedAt IS NULL GROUP BY i.severity")
    List<Object[]> countBySeverity();

    // Analytics: count by department
    @Query("SELECT i.assignedDepartment.name, COUNT(i) FROM Incident i " +
           "WHERE i.deletedAt IS NULL AND i.assignedDepartment IS NOT NULL " +
           "GROUP BY i.assignedDepartment.name")
    List<Object[]> countByDepartment();

    // Analytics: average resolution time in seconds
    @Query(value = "SELECT AVG(EXTRACT(EPOCH FROM (i.resolved_at - i.created_at))) FROM incidents i " +
           "WHERE i.deleted_at IS NULL AND i.resolved_at IS NOT NULL", nativeQuery = true)
    Double avgResolutionTimeSeconds();

    // Analytics: incidents created after a given time (for trend)
    @Query("SELECT i FROM Incident i WHERE i.deletedAt IS NULL AND i.createdAt >= :since ORDER BY i.createdAt ASC")
    List<Incident> findCreatedAfter(@Param("since") Instant since);

    long countByDeletedAtIsNull();

    long countByStatusAndDeletedAtIsNull(IncidentStatus status);

    long countBySeverityAndDeletedAtIsNull(IncidentSeverity severity);
}
