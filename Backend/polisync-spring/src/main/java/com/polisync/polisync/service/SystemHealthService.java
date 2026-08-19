package com.polisync.polisync.service;

import com.polisync.polisync.repository.AuditLogRepository;
import com.polisync.polisync.repository.IncidentRepository;
import com.polisync.polisync.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.sql.DataSource;
import java.io.File;
import java.lang.management.ManagementFactory;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.time.Duration;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Collects real runtime health information: database connectivity, applied
 * schema migrations, JVM memory, disk space and persisted record counts.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class SystemHealthService {

    public static final String STATUS_UP = "UP";
    public static final String STATUS_DOWN = "DOWN";

    private final DataSource dataSource;
    private final JdbcTemplate jdbcTemplate;
    private final UserRepository userRepository;
    private final IncidentRepository incidentRepository;
    private final AuditLogRepository auditLogRepository;

    @Value("${spring.application.name:polisync}")
    private String applicationName;

    /** Lightweight, publicly exposable health payload. */
    public Map<String, Object> basicHealth() {
        Map<String, Object> database = databaseStatus();
        boolean up = STATUS_UP.equals(database.get("status"));

        Map<String, Object> health = new LinkedHashMap<>();
        health.put("status", up ? STATUS_UP : STATUS_DOWN);
        health.put("service", applicationName);
        health.put("database", database.get("status"));
        health.put("timestamp", Instant.now());
        return health;
    }

    public boolean isHealthy(Map<String, Object> health) {
        return STATUS_UP.equals(health.get("status"));
    }

    /** Detailed health payload for administrators. */
    @Transactional(readOnly = true)
    public Map<String, Object> detailedHealth() {
        Map<String, Object> database = databaseStatus();
        boolean up = STATUS_UP.equals(database.get("status"));

        Map<String, Object> health = new LinkedHashMap<>();
        health.put("status", up ? STATUS_UP : STATUS_DOWN);
        health.put("service", applicationName);
        health.put("timestamp", Instant.now());
        health.put("database", database);
        health.put("jvm", jvmStatus());
        health.put("disk", diskStatus());
        if (up) {
            health.put("records", recordCounts());
        }
        return health;
    }

    private Map<String, Object> databaseStatus() {
        Map<String, Object> status = new LinkedHashMap<>();
        long start = System.nanoTime();
        try (Connection connection = dataSource.getConnection()) {
            boolean valid = connection.isValid(2);
            long latencyMs = Duration.ofNanos(System.nanoTime() - start).toMillis();
            status.put("status", valid ? STATUS_UP : STATUS_DOWN);
            status.put("latencyMs", latencyMs);
            DatabaseMetaData metaData = connection.getMetaData();
            status.put("product", metaData.getDatabaseProductName());
            status.put("version", metaData.getDatabaseProductVersion());
            status.put("appliedMigrations", appliedMigrations());
        } catch (Exception ex) {
            log.error("Database health check failed: {}", ex.getMessage());
            status.put("status", STATUS_DOWN);
            status.put("error", ex.getClass().getSimpleName());
        }
        return status;
    }

    private Object appliedMigrations() {
        try {
            Integer count = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM flyway_schema_history WHERE success = TRUE", Integer.class);
            return count != null ? count : 0;
        } catch (Exception ex) {
            log.debug("Flyway history unavailable: {}", ex.getMessage());
            return "unavailable";
        }
    }

    private Map<String, Object> jvmStatus() {
        Runtime runtime = Runtime.getRuntime();
        Map<String, Object> jvm = new LinkedHashMap<>();
        jvm.put("uptimeSeconds", ManagementFactory.getRuntimeMXBean().getUptime() / 1000);
        jvm.put("javaVersion", System.getProperty("java.version"));
        jvm.put("availableProcessors", runtime.availableProcessors());
        jvm.put("maxMemoryMb", runtime.maxMemory() / (1024 * 1024));
        jvm.put("totalMemoryMb", runtime.totalMemory() / (1024 * 1024));
        jvm.put("freeMemoryMb", runtime.freeMemory() / (1024 * 1024));
        jvm.put("threadCount", ManagementFactory.getThreadMXBean().getThreadCount());
        return jvm;
    }

    private Map<String, Object> diskStatus() {
        File root = new File(".");
        Map<String, Object> disk = new LinkedHashMap<>();
        disk.put("totalMb", root.getTotalSpace() / (1024 * 1024));
        disk.put("freeMb", root.getUsableSpace() / (1024 * 1024));
        return disk;
    }

    private Map<String, Object> recordCounts() {
        Map<String, Object> counts = new LinkedHashMap<>();
        counts.put("users", userRepository.count());
        counts.put("incidents", incidentRepository.count());
        counts.put("auditLogs", auditLogRepository.count());
        return counts;
    }
}
