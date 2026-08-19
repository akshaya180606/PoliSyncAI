package com.polisync.polisync.service;

import com.polisync.polisync.dto.incident.*;
import com.polisync.polisync.entity.*;
import com.polisync.polisync.exception.BadRequestException;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.*;
import com.polisync.polisync.util.IncidentCodeGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final IncidentNoteRepository incidentNoteRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final IncidentCodeGenerator codeGenerator;
    private final AuditLogService auditLogService;

    @Transactional
    public IncidentResponse create(CreateIncidentRequest request, User reporter) {
        Incident incident = Incident.builder()
                .incidentCode(codeGenerator.generate())
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .category(request.getCategory())
                .severity(request.getSeverity())
                .status(IncidentStatus.REPORTED)
                .reportedBy(reporter)
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .address(request.getAddress())
                .build();

        incidentRepository.save(incident);
        log.info("Incident created: {} by user {}", incident.getIncidentCode(), reporter.getEmail());
        auditLogService.log(reporter, AuditAction.CREATE_INCIDENT,
                "Incident", incident.getId().toString());
        return IncidentResponse.from(incident);
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getAll(IncidentStatus status, IncidentSeverity severity,
                                         IncidentCategory category, Long departmentId,
                                         Pageable pageable) {
        return incidentRepository
                .findFiltered(status, severity, category, departmentId, pageable)
                .map(IncidentResponse::from);
    }

    @Transactional(readOnly = true)
    public IncidentResponse getById(Long id) {
        return IncidentResponse.from(findActiveOrThrow(id));
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getMyIncidents(User reporter, Pageable pageable) {
        return incidentRepository
                .findByReportedByAndDeletedAtIsNull(reporter, pageable)
                .map(IncidentResponse::from);
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getActive() {
        return incidentRepository.findAllActive().stream()
                .map(IncidentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> getCritical() {
        return incidentRepository.findAllCriticalActive().stream()
                .map(IncidentResponse::from).toList();
    }

    @Transactional
    public IncidentResponse update(Long id, UpdateIncidentRequest request, User actor) {
        Incident incident = findActiveOrThrow(id);

        if (request.getTitle() != null)       incident.setTitle(request.getTitle().trim());
        if (request.getDescription() != null) incident.setDescription(request.getDescription().trim());
        if (request.getCategory() != null)    incident.setCategory(request.getCategory());
        if (request.getSeverity() != null)    incident.setSeverity(request.getSeverity());
        if (request.getLatitude() != null)    incident.setLatitude(request.getLatitude());
        if (request.getLongitude() != null)   incident.setLongitude(request.getLongitude());
        if (request.getAddress() != null)     incident.setAddress(request.getAddress());

        incidentRepository.save(incident);
        auditLogService.log(actor, AuditAction.UPDATE_INCIDENT,
                "Incident", incident.getId().toString());
        return IncidentResponse.from(incident);
    }

    @Transactional
    public IncidentResponse patchStatus(Long id, PatchStatusRequest request, User actor) {
        Incident incident = findActiveOrThrow(id);
        IncidentStatus newStatus = request.getStatus();

        if (newStatus == IncidentStatus.RESOLVED) {
            incident.setResolvedAt(Instant.now());
        }
        incident.setStatus(newStatus);

        if (request.getNote() != null && !request.getNote().isBlank()) {
            addNoteInternal(incident, actor, request.getNote());
        }

        incidentRepository.save(incident);
        log.info("Incident {} status changed to {} by {}", incident.getIncidentCode(),
                newStatus, actor.getEmail());

        AuditAction action = newStatus == IncidentStatus.RESOLVED
                ? AuditAction.RESOLVE_INCIDENT : AuditAction.UPDATE_INCIDENT;
        auditLogService.log(actor, action, "Incident", incident.getId().toString());
        return IncidentResponse.from(incident);
    }

    @Transactional
    public IncidentResponse assign(Long id, AssignIncidentRequest request, User actor) {
        Incident incident = findActiveOrThrow(id);

        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", request.getDepartmentId()));
        incident.setAssignedDepartment(dept);
        incident.setStatus(IncidentStatus.ASSIGNED);

        if (request.getOfficerId() != null) {
            User officer = userRepository.findById(request.getOfficerId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", request.getOfficerId()));
            incident.setAssignedOfficer(officer);
        }

        if (request.getNote() != null && !request.getNote().isBlank()) {
            addNoteInternal(incident, actor, request.getNote());
        }

        incidentRepository.save(incident);
        auditLogService.log(actor, AuditAction.ASSIGN_INCIDENT,
                "Incident", incident.getId().toString());
        return IncidentResponse.from(incident);
    }

    @Transactional
    public IncidentResponse addNote(Long id, String noteText, User actor) {
        Incident incident = findActiveOrThrow(id);
        if (noteText == null || noteText.isBlank()) {
            throw new BadRequestException("Note text cannot be empty");
        }
        addNoteInternal(incident, actor, noteText);
        incidentRepository.save(incident);
        return IncidentResponse.from(incident);
    }

    @Transactional
    public void softDelete(Long id, User actor) {
        Incident incident = findActiveOrThrow(id);
        incident.setDeletedAt(Instant.now());
        incidentRepository.save(incident);
        auditLogService.log(actor, AuditAction.DELETE_INCIDENT,
                "Incident", incident.getId().toString());
    }

    // ── Internal helpers ──────────────────────────────────────────────────────

    private Incident findActiveOrThrow(Long id) {
        return incidentRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new ResourceNotFoundException("Incident", id));
    }

    private void addNoteInternal(Incident incident, User author, String text) {
        IncidentNote note = IncidentNote.builder()
                .incident(incident)
                .author(author)
                .note(text)
                .build();
        incident.getNotes().add(note);
    }
}
