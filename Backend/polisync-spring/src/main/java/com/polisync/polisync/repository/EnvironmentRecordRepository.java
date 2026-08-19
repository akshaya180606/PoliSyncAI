package com.polisync.polisync.repository;

import com.polisync.polisync.entity.EnvironmentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface EnvironmentRecordRepository extends JpaRepository<EnvironmentRecord, Long> {

    Optional<EnvironmentRecord> findTopByOrderByRecordedAtDesc();

    List<EnvironmentRecord> findByRecordedAtAfterOrderByRecordedAtAsc(Instant since);

    // AQI trend: average AQI per hour for the last N hours
    @Query("SELECT FUNCTION('date_trunc', 'hour', er.recordedAt), AVG(er.aqi) " +
           "FROM EnvironmentRecord er WHERE er.recordedAt >= :since " +
           "GROUP BY FUNCTION('date_trunc', 'hour', er.recordedAt) " +
           "ORDER BY FUNCTION('date_trunc', 'hour', er.recordedAt) ASC")
    List<Object[]> avgAqiPerHourSince(@Param("since") Instant since);
}
