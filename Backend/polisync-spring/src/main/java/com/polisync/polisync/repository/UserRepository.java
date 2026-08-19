package com.polisync.polisync.repository;

import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(UserRole role);

    List<User> findByDepartment(Department department);

    List<User> findByActiveTrue();

    Page<User> findAll(Pageable pageable);

    @Query("SELECT u FROM User u WHERE " +
           "(CAST(:role AS string) IS NULL OR u.role = :role) AND " +
           "(CAST(:departmentId AS long) IS NULL OR u.department.id = :departmentId)")
    Page<User> findFiltered(
            @Param("role") UserRole role,
            @Param("departmentId") Long departmentId,
            Pageable pageable);
}
