package com.polisync.polisync.repository;

import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository extends JpaRepository<Department, Long> {

    Optional<Department> findByCode(DepartmentCode code);

    List<Department> findAllByActiveTrue();

    boolean existsByCode(DepartmentCode code);
}
