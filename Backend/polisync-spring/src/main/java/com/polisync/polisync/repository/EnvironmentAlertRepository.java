package com.polisync.polisync.repository;

import com.polisync.polisync.entity.EnvironmentAlert;
import com.polisync.polisync.entity.IncidentSeverity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EnvironmentAlertRepository extends JpaRepository<EnvironmentAlert, Long> {

    List<EnvironmentAlert> findByActiveTrueOrderByCreatedAtDesc();

    List<EnvironmentAlert> findByActiveTrueAndSeverityOrderByCreatedAtDesc(IncidentSeverity severity);
}
