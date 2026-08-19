package com.polisync.polisync.controller;

import com.polisync.polisync.AbstractIntegrationTest;
import com.polisync.polisync.dto.admin.ChangeRoleRequest;
import com.polisync.polisync.dto.admin.CreateUserRequest;
import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminControllerIntegrationTest extends AbstractIntegrationTest {

    private String adminAuth;

    @BeforeEach
    void createAdmin() {
        adminAuth = bearerFor(createUser("admin@polisync.ai", UserRole.SYSTEM_ADMIN));
    }

    @Test
    void listsUsersFromTheDatabase() throws Exception {
        createUser("officer@polisync.ai", UserRole.POLICE_OFFICER);

        mockMvc.perform(get("/api/admin/users").header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.totalElements").value(2));
    }

    @Test
    void filtersUsersByRole() throws Exception {
        createUser("officer@polisync.ai", UserRole.POLICE_OFFICER);

        mockMvc.perform(get("/api/admin/users")
                        .param("role", UserRole.POLICE_OFFICER.name())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalElements").value(1))
                .andExpect(jsonPath("$.data.content[0].email").value("officer@polisync.ai"));
    }

    @Test
    void createsUserWithHashedPasswordAndDepartment() throws Exception {
        Department department = createDepartment(DepartmentCode.TRAFFIC, "Traffic Department");

        CreateUserRequest request = new CreateUserRequest();
        request.setFirstName("Priya");
        request.setLastName("Kumar");
        request.setEmail("Priya.Kumar@polisync.ai");
        request.setPassword("Str0ng@Pass");
        request.setRole(UserRole.TRAFFIC_OFFICER);
        request.setDepartmentId(department.getId());

        mockMvc.perform(post("/api/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.email").value("priya.kumar@polisync.ai"))
                .andExpect(jsonPath("$.data.departmentName").value("Traffic Department"));

        User saved = userRepository.findByEmail("priya.kumar@polisync.ai").orElseThrow();
        assertThat(saved.getPasswordHash()).isNotEqualTo("Str0ng@Pass");
        assertThat(passwordEncoder.matches("Str0ng@Pass", saved.getPasswordHash())).isTrue();
    }

    @Test
    void rejectsDuplicateEmailWithConflict() throws Exception {
        createUser("duplicate@polisync.ai", UserRole.CITIZEN);

        CreateUserRequest request = new CreateUserRequest();
        request.setFirstName("Dupe");
        request.setLastName("User");
        request.setEmail("duplicate@polisync.ai");
        request.setPassword("Str0ng@Pass");
        request.setRole(UserRole.CITIZEN);

        mockMvc.perform(post("/api/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errorCode").value("CONFLICT"));
    }

    @Test
    void rejectsInvalidUserPayload() throws Exception {
        CreateUserRequest request = new CreateUserRequest();
        request.setFirstName("");
        request.setLastName("User");
        request.setEmail("not-an-email");
        request.setPassword("short");
        request.setRole(UserRole.CITIZEN);

        mockMvc.perform(post("/api/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.errorCode").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }

    @Test
    void deactivatesAndActivatesUser() throws Exception {
        User citizen = createUser("citizen@polisync.ai", UserRole.CITIZEN);

        mockMvc.perform(patch("/api/admin/users/{id}/deactivate", citizen.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));
        assertThat(userRepository.findById(citizen.getId()).orElseThrow().isActive()).isFalse();

        mockMvc.perform(patch("/api/admin/users/{id}/activate", citizen.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(true));
        assertThat(userRepository.findById(citizen.getId()).orElseThrow().isActive()).isTrue();
    }

    @Test
    void changesUserRoleAndPersistsIt() throws Exception {
        User citizen = createUser("promote@polisync.ai", UserRole.CITIZEN);

        ChangeRoleRequest request = new ChangeRoleRequest();
        request.setRole(UserRole.MUNICIPAL_OFFICER);

        mockMvc.perform(patch("/api/admin/users/{id}/role", citizen.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.role").value("MUNICIPAL_OFFICER"));

        assertThat(userRepository.findById(citizen.getId()).orElseThrow().getRole())
                .isEqualTo(UserRole.MUNICIPAL_OFFICER);
    }

    @Test
    void returnsNotFoundForUnknownUser() throws Exception {
        mockMvc.perform(patch("/api/admin/users/{id}/deactivate", 999999L)
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.errorCode").value("RESOURCE_NOT_FOUND"));
    }

    @Test
    void listsAllSupportedRoles() throws Exception {
        mockMvc.perform(get("/api/admin/roles").header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(UserRole.values().length));
    }

    @Test
    void listsDepartmentsIncludingInactive() throws Exception {
        Department inactive = createDepartment(DepartmentCode.PUBLIC, "Public Services");
        inactive.setActive(false);
        departmentRepository.save(inactive);

        mockMvc.perform(get("/api/admin/departments").header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1));
    }

    @Test
    void auditLogsRecordAdminActions() throws Exception {
        User citizen = createUser("audited@polisync.ai", UserRole.CITIZEN);

        mockMvc.perform(patch("/api/admin/users/{id}/deactivate", citizen.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk());
        awaitAuditEntries(1);

        mockMvc.perform(get("/api/admin/audit-logs").header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.content[0].action").value("UPDATE_USER"))
                .andExpect(jsonPath("$.data.content[0].actorEmail").value("admin@polisync.ai"));
    }

    @Test
    void systemHealthReportsRealDatabaseState() throws Exception {
        mockMvc.perform(get("/api/admin/system-health")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("UP"))
                .andExpect(jsonPath("$.data.database.status").value("UP"))
                .andExpect(jsonPath("$.data.database.product").value("PostgreSQL"))
                .andExpect(jsonPath("$.data.jvm.uptimeSeconds").exists())
                .andExpect(jsonPath("$.data.records.users").value(1));
    }

    @Test
    void nonAdminCannotUseAdminEndpoints() throws Exception {
        String commissioner = bearerFor(
                createUser("commissioner@polisync.ai", UserRole.CITY_COMMISSIONER));

        mockMvc.perform(get("/api/admin/users").header(HttpHeaders.AUTHORIZATION, commissioner))
                .andExpect(status().isForbidden());
    }
}
