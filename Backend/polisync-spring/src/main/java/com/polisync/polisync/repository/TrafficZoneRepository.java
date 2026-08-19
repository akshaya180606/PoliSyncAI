package com.polisync.polisync.repository;

import com.polisync.polisync.entity.TrafficZone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TrafficZoneRepository extends JpaRepository<TrafficZone, Long> {

    List<TrafficZone> findByActiveTrueOrderByZoneCodeAsc();

    Optional<TrafficZone> findByZoneCode(String zoneCode);

    boolean existsByZoneCode(String zoneCode);
}
