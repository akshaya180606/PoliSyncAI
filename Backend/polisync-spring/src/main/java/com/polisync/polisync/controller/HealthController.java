package com.polisync.polisync.controller;

import com.polisync.polisync.service.SystemHealthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@Tag(name = "Health", description = "Service and database health")
public class HealthController {

    private final SystemHealthService systemHealthService;

    @GetMapping({"/api/health", "/healthz"})
    @Operation(summary = "Liveness and database readiness check")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> health = systemHealthService.basicHealth();
        HttpStatus status = systemHealthService.isHealthy(health)
                ? HttpStatus.OK
                : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(status).body(health);
    }
}
