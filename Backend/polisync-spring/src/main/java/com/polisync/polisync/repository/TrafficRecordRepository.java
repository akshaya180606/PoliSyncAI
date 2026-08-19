package com.polisync.polisync.repository;

import com.polisync.polisync.entity.TrafficRecord;
import com.polisync.polisync.entity.TrafficZone;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface TrafficRecordRepository extends JpaRepository<TrafficRecord, Long> {

    Optional<TrafficRecord> findTopByZoneOrderByRecordedAtDesc(TrafficZone zone);

    List<TrafficRecord> findByZoneAndRecordedAtAfterOrderByRecordedAtAsc(TrafficZone zone, Instant since);

    // Latest record for every active zone (used for dashboard/GIS)
    @Query("SELECT tr FROM TrafficRecord tr WHERE tr.recordedAt = " +
           "(SELECT MAX(tr2.recordedAt) FROM TrafficRecord tr2 WHERE tr2.zone = tr.zone) " +
           "AND tr.zone.active = true")
    List<TrafficRecord> findLatestPerZone();

    // Analytics: average congestion counts
    @Query("SELECT tr.congestionLevel, COUNT(tr) FROM TrafficRecord tr " +
           "WHERE tr.recordedAt >= :since GROUP BY tr.congestionLevel")
    List<Object[]> countByCongestionLevelSince(@Param("since") Instant since);
}
