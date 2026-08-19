package com.polisync.polisync.dto.hospital;

import com.polisync.polisync.entity.EmergencyAvailability;
import com.polisync.polisync.entity.Hospital;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class HospitalResponse {

    private Long id;
    private String name;
    private String address;
    private String area;
    private Double latitude;
    private Double longitude;
    private String phone;
    private EmergencyAvailability emergencyAvailable;
    private int totalBeds;
    private int availableBeds;
    private int icuBeds;
    private int availableIcuBeds;
    private boolean oxygenAvailable;
    private boolean ambulanceFacility;
    private Instant updatedAt;

    public static HospitalResponse from(Hospital h) {
        return HospitalResponse.builder()
                .id(h.getId())
                .name(h.getName())
                .address(h.getAddress())
                .area(h.getArea())
                .latitude(h.getLatitude())
                .longitude(h.getLongitude())
                .phone(h.getPhone())
                .emergencyAvailable(h.getEmergencyAvailable())
                .totalBeds(h.getTotalBeds())
                .availableBeds(h.getAvailableBeds())
                .icuBeds(h.getIcuBeds())
                .availableIcuBeds(h.getAvailableIcuBeds())
                .oxygenAvailable(h.isOxygenAvailable())
                .ambulanceFacility(h.isAmbulanceFacility())
                .updatedAt(h.getUpdatedAt())
                .build();
    }
}
