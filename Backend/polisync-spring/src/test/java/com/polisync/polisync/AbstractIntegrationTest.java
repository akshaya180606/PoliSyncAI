package com.polisync.polisync;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import com.polisync.polisync.repository.AuditLogRepository;
import com.polisync.polisync.repository.DepartmentRepository;
import com.polisync.polisync.repository.RefreshTokenRepository;
import com.polisync.polisync.repository.UserRepository;
import com.polisync.polisync.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.testcontainers.containers.PostgreSQLContainer;

/**
 * Base class for integration tests. Boots the full application against a
 * throwaway PostgreSQL container so Flyway migrations and JPA schema
 * validation are exercised for real.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
public abstract class AbstractIntegrationTest {

    static final PostgreSQLContainer<?> POSTGRES =
            new PostgreSQLContainer<>("postgres:16-alpine")
                    .withDatabaseName("polisync")
                    .withUsername("polisync")
                    .withPassword("polisync");

    static {
        POSTGRES.start();
    }

    @DynamicPropertySource
    static void datasourceProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", POSTGRES::getJdbcUrl);
        registry.add("spring.datasource.username", POSTGRES::getUsername);
        registry.add("spring.datasource.password", POSTGRES::getPassword);
    }

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected UserRepository userRepository;

    @Autowired
    protected DepartmentRepository departmentRepository;

    @Autowired
    protected AuditLogRepository auditLogRepository;

    @Autowired
    protected RefreshTokenRepository refreshTokenRepository;

    @Autowired
    protected PasswordEncoder passwordEncoder;

    @Autowired
    protected JwtService jwtService;

    @BeforeEach
    void resetDatabase() {
        auditLogRepository.deleteAll();
        refreshTokenRepository.deleteAll();
        userRepository.deleteAll();
        departmentRepository.deleteAll();
    }

    protected User createUser(String email, UserRole role) {
        User user = User.builder()
                .firstName("Test")
                .lastName(role.name())
                .email(email)
                .passwordHash(passwordEncoder.encode("Test@12345"))
                .role(role)
                .active(true)
                .build();
        return userRepository.save(user);
    }

    protected Department createDepartment(DepartmentCode code, String name) {
        return departmentRepository.save(Department.builder()
                .name(name)
                .code(code)
                .description(name + " department")
                .active(true)
                .build());
    }

    /**
     * Audit logging is asynchronous, so tests wait briefly for the entry to land.
     */
    protected void awaitAuditEntries(long expected) throws InterruptedException {
        for (int attempt = 0; attempt < 100 && auditLogRepository.count() < expected; attempt++) {
            Thread.sleep(100);
        }
    }

    protected String bearerFor(User user) {
        return "Bearer " + jwtService.generateAccessToken(user);
    }
}
