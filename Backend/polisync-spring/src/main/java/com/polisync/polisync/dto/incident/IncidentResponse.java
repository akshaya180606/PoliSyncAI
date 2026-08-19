package com.polisync.polisync.dto.incident;

import com.polisync.polisync.entity.*;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@Builder
public class IncidentResponse {

    private Long id;
    private String incidentCode;
    private String title;
    private String description;
    private IncidentCategory category;
    private IncidentSeverity severity;
    private IncidentStatus status;

    // Reporter
    private Long reportedById;
    private String reportedByName;

    // Assignment
    private Long assignedDepartmentId;
    private String assignedDepartmentName;
    private Long assignedOfficerId;
    private String assignedOfficerName;

    // Location
    private Double latitude;
    private Double longitude;
    private String address;

    // Media
    private String imageUrl;

    // AI analysis
    private String aiClassification;
    private Integer aiConfidence;
    private IncidentSeverity aiPriority;
    private String aiSummary;
    private String aiRecommendedActions;
    private String aiRecommendedDepartment;

    // Notes
    private List<IncidentNoteResponse> notes;

    // Timestamps
    private Instant createdAt;
    private Instant updatedAt;
    private Instant resolvedAt;

    public static IncidentResponse from(Incident i) {
        return IncidentResponse.builder()
                .id(i.getId())
                .incidentCode(i.getIncidentCode())
                .title(i.getTitle())
                .description(i.getDescription())
                .category(i.getCategory())
                .severity(i.getSeverity())
                .status(i.getStatus())
                .reportedById(i.getReportedBy() != null ? i.getReportedBy().getId() : null)
                .reportedByName(i.getReportedBy() != null ? i.getReportedBy().getFullName() : null)
                .assignedDepartmentId(i.getAssignedDepartment() != null
                        ? i.getAssignedDepartment().getId() : null)
                .assignedDepartmentName(i.getAssignedDepartment() != null
                        ? i.getAssignedDepartment().getName() : null)
                .assignedOfficerId(i.getAssignedOfficer() != null
                        ? i.getAssignedOfficer().getId() : null)
                .assignedOfficerName(i.getAssignedOfficer() != null
                        ? i.getAssignedOfficer().getFullName() : null)
                .latitude(i.getLatitude())
                .longitude(i.getLongitude())
                .address(i.getAddress())
                .imageUrl(i.getImageUrl())
                .aiClassification(i.getAiClassification())
                .aiConfidence(i.getAiConfidence())
                .aiPriority(i.getAiPriority())
                .aiSummary(i.getAiSummary())
                .aiRecommendedActions(i.getAiRecommendedActions())
                .aiRecommendedDepartment(i.getAiRecommendedDepartment())
                .notes(i.getNotes().stream().map(IncidentNoteResponse::from).toList())
                .createdAt(i.getCreatedAt())
                .updatedAt(i.getUpdatedAt())
                .resolvedAt(i.getResolvedAt())
                .build();
    }
}
