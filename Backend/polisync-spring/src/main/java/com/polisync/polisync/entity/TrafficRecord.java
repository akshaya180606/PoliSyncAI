package com.polisync.polisync.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "traffic_records")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TrafficRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "zone_id", nullable = false)
    private TrafficZone zone;

    @Column(name = "vehicle_count", nullable = false)
    private int vehicleCount;

    @Enumerated(EnumType.STRING)
    @Column(name = "congestion_level", columnDefinition = "congestion_level", nullable = false)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.NAMED_ENUM)
    private CongestionLevel congestionLevel;

    @Column(name = "average_speed_kmh")
    private Double averageSpeedKmh;

    @Enumerated(EnumType.STRING)
    @Column(name = "predicted_15min", columnDefinition = "congestion_level")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.NAMED_ENUM)
    private CongestionLevel predicted15min;

    @Enumerated(EnumType.STRING)
    @Column(name = "predicted_30min", columnDefinition = "congestion_level")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.NAMED_ENUM)
    private CongestionLevel predicted30min;

    @Enumerated(EnumType.STRING)
    @Column(name = "predicted_60min", columnDefinition = "congestion_level")
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.NAMED_ENUM)
    private CongestionLevel predicted60min;

    @Column(name = "recorded_at", nullable = false)
    private Instant recordedAt;

    @PrePersist
    protected void onCreate() {
        if (recordedAt == null) recordedAt = Instant.now();
    }
}
