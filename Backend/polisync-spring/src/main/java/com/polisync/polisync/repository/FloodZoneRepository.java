package com.polisync.polisync.repository;

import com.polisync.polisync.entity.FloodRiskLevel;
import com.polisync.polisync.entity.FloodZone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FloodZoneRepository extends JpaRepository<FloodZone, Long> {

    List<FloodZone> findByActiveTrueOrderByRiskLevelDesc();

    List<FloodZone> findByActiveTrueAndRiskLevelIn(List<FloodRiskLevel> levels);

    Optional<FloodZone> findByZoneCode(String zoneCode);
}
