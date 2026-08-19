package com.polisync.polisync.service;

import com.polisync.polisync.dto.department.DepartmentRequest;
import com.polisync.polisync.dto.department.DepartmentResponse;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.exception.ConflictException;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final AuditLogService auditLogService;

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAll(boolean includeInactive) {
        List<Department> departments = includeInactive
                ? departmentRepository.findAll()
                : departmentRepository.findAllByActiveTrue();
        return departments.stream().map(DepartmentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getById(Long id) {
        return DepartmentResponse.from(findById(id));
    }

    @Transactional(readOnly = true)
    public DepartmentResponse getByCode(DepartmentCode code) {
        Department department = departmentRepository.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Department", code.name()));
        return DepartmentResponse.from(department);
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request, User actor) {
        if (departmentRepository.existsByCode(request.getCode())) {
            throw new ConflictException(
                    "A department with code " + request.getCode() + " already exists");
        }
        Department department = Department.builder()
                .name(request.getName())
                .code(request.getCode())
                .description(request.getDescription())
                .contactEmail(request.getContactEmail())
                .contactPhone(request.getContactPhone())
                .active(true)
                .build();
        Department saved = departmentRepository.save(department);
        auditLogService.log(actor, AuditAction.ADMIN_ACTION, "Department",
                String.valueOf(saved.getId()), null,
                Map.of("action", "create", "code", saved.getCode().name()));
        return DepartmentResponse.from(saved);
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request, User actor) {
        Department department = findById(id);
        if (department.getCode() != request.getCode()
                && departmentRepository.existsByCode(request.getCode())) {
            throw new ConflictException(
                    "A department with code " + request.getCode() + " already exists");
        }
        department.setName(request.getName());
        department.setCode(request.getCode());
        department.setDescription(request.getDescription());
        department.setContactEmail(request.getContactEmail());
        department.setContactPhone(request.getContactPhone());
        Department saved = departmentRepository.save(department);
        auditLogService.log(actor, AuditAction.ADMIN_ACTION, "Department",
                String.valueOf(saved.getId()), null, Map.of("action", "update"));
        return DepartmentResponse.from(saved);
    }

    @Transactional
    public DepartmentResponse setActive(Long id, boolean active, User actor) {
        Department department = findById(id);
        department.setActive(active);
        Department saved = departmentRepository.save(department);
        auditLogService.log(actor, AuditAction.ADMIN_ACTION, "Department",
                String.valueOf(saved.getId()), null,
                Map.of("action", active ? "activate" : "deactivate"));
        return DepartmentResponse.from(saved);
    }

    private Department findById(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", id));
    }
}
