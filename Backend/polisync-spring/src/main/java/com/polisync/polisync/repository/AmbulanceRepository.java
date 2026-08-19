package com.polisync.polisync.repository;

import com.polisync.polisync.entity.Ambulance;
import com.polisync.polisync.entity.AmbulanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AmbulanceRepository extends JpaRepository<Ambulance, Long> {

    List<Ambulance> findByActiveTrueOrderByStatusAsc();

    List<Ambulance> findByStatusAndActiveTrue(AmbulanceStatus status);

    List<Ambulance> findByHospitalIdAndActiveTrue(Long hospitalId);

    // Nearest available ambulances within bounding box
    @Query("SELECT a FROM Ambulance a WHERE a.active = true AND a.status = 'AVAILABLE' AND " +
           "a.latitude BETWEEN :minLat AND :maxLat AND " +
           "a.longitude BETWEEN :minLng AND :maxLng")
    List<Ambulance> findAvailableNearby(
            @Param("minLat") double minLat,
            @Param("maxLat") double maxLat,
            @Param("minLng") double minLng,
            @Param("maxLng") double maxLng);

    // GIS: all active with coordinates
    @Query("SELECT a FROM Ambulance a WHERE a.active = true AND " +
           "a.latitude IS NOT NULL AND a.longitude IS NOT NULL")
    List<Ambulance> findAllActiveWithCoordinates();

    long countByStatusAndActiveTrue(AmbulanceStatus status);
}
