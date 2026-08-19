package com.polisync.polisync.repository;

import com.polisync.polisync.entity.EmergencyDispatch;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmergencyDispatchRepository extends JpaRepository<EmergencyDispatch, Long> {

    List<EmergencyDispatch> findByIncidentIdOrderByDispatchTimeDesc(Long incidentId);

    Optional<EmergencyDispatch> findTopByIncidentIdOrderByDispatchTimeDesc(Long incidentId);

    List<EmergencyDispatch> findByStatus(String status);

    List<EmergencyDispatch> findByAmbulanceIdOrderByDispatchTimeDesc(Long ambulanceId);

    Page<EmergencyDispatch> findByStatusOrderByDispatchTimeDesc(String status, Pageable pageable);
}
