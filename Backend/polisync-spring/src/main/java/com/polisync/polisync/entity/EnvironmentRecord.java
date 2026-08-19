package com.polisync.polisync.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "environment_records")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class EnvironmentRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer aqi;

    @Column(name = "aqi_label", length = 50)
    private String aqiLabel;

    private Double temperature;
    private Double humidity;

    @Column(name = "rainfall_mm")
    private Double rainfallMm;

    @Enumerated(EnumType.STRING)
    @Column(name = "flood_risk", columnDefinition = "flood_risk_level", nullable = false)
    @org.hibernate.annotations.JdbcTypeCode(org.hibernate.type.SqlTypes.NAMED_ENUM)
    private FloodRiskLevel floodRisk;

    private Double latitude;
    private Double longitude;

    @Column(name = "location_name", length = 255)
    private String locationName;

    @Column(length = 100)
    private String source;

    @Column(name = "recorded_at", nullable = false)
    private Instant recordedAt;

    @PrePersist
    protected void onCreate() {
        if (recordedAt == null) recordedAt = Instant.now();
    }
}
