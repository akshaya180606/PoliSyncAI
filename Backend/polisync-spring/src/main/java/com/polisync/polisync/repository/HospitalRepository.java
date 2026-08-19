package com.polisync.polisync.repository;

import com.polisync.polisync.entity.EmergencyAvailability;
import com.polisync.polisync.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    List<Hospital> findByActiveTrue();

    List<Hospital> findByActiveTrueAndEmergencyAvailableNot(EmergencyAvailability status);

    // Bounding-box proximity query — caller computes lat/lng deltas from radius
    @Query("SELECT h FROM Hospital h WHERE h.active = true AND " +
           "h.latitude BETWEEN :minLat AND :maxLat AND " +
           "h.longitude BETWEEN :minLng AND :maxLng")
    List<Hospital> findNearby(
            @Param("minLat") double minLat,
            @Param("maxLat") double maxLat,
            @Param("minLng") double minLng,
            @Param("maxLng") double maxLng);

    // Analytics
    @Query("SELECT SUM(h.availableBeds) FROM Hospital h WHERE h.active = true")
    Long sumAvailableBeds();

    @Query("SELECT SUM(h.availableIcuBeds) FROM Hospital h WHERE h.active = true")
    Long sumAvailableIcuBeds();
}
