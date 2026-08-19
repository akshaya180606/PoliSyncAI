package com.polisync.polisync.util;

import com.polisync.polisync.repository.IncidentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.Year;

@Component
@RequiredArgsConstructor
public class IncidentCodeGenerator {

    private final IncidentRepository incidentRepository;

    /**
     * Generates a unique incident code in the format INC-YYYY-NNNNN.
     * Uses total incident count (including deleted) as the sequence base
     * so codes are always monotonically increasing within a year.
     */
    public synchronized String generate() {
        int year = Year.now().getValue();
        long count = incidentRepository.count() + 1;
        return String.format("INC-%d-%05d", year, count);
    }
}
