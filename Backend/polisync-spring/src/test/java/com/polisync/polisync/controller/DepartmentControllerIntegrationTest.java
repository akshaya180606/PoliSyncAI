package com.polisync.polisync.controller;

import com.polisync.polisync.AbstractIntegrationTest;
import com.polisync.polisync.dto.department.DepartmentRequest;
import com.polisync.polisync.entity.Department;
import com.polisync.polisync.entity.DepartmentCode;
import com.polisync.polisync.entity.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class DepartmentControllerIntegrationTest extends AbstractIntegrationTest {

    private String adminAuth;
    private String citizenAuth;

    @BeforeEach
    void createActors() {
        adminAuth = bearerFor(createUser("dept-admin@polisync.ai", UserRole.SYSTEM_ADMIN));
        citizenAuth = bearerFor(createUser("dept-citizen@polisync.ai", UserRole.CITIZEN));
    }

    private DepartmentRequest request(DepartmentCode code, String name) {
        DepartmentRequest request = new DepartmentRequest();
        request.setName(name);
        request.setCode(code);
        request.setDescription(name + " description");
        request.setContactEmail("contact@polisync.ai");
        request.setContactPhone("+911234567890");
        return request;
    }

    @Test
    void anyAuthenticatedUserCanListActiveDepartments() throws Exception {
        createDepartment(DepartmentCode.POLICE, "Police Department");
        Department inactive = createDepartment(DepartmentCode.TRAFFIC, "Traffic Department");
        inactive.setActive(false);
        departmentRepository.save(inactive);

        mockMvc.perform(get("/api/departments").header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].code").value("POLICE"));

        mockMvc.perform(get("/api/departments")
                        .param("includeInactive", "true")
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(2));
    }

    @Test
    void unauthenticatedListingIsRejected() throws Exception {
        mockMvc.perform(get("/api/departments"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void fetchesDepartmentByIdAndCode() throws Exception {
        Department department = createDepartment(DepartmentCode.HEALTHCARE, "Healthcare");

        mockMvc.perform(get("/api/departments/{id}", department.getId())
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Healthcare"));

        mockMvc.perform(get("/api/departments/code/{code}", DepartmentCode.HEALTHCARE)
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(department.getId()));
    }

    @Test
    void returnsNotFoundForUnknownDepartment() throws Exception {
        mockMvc.perform(get("/api/departments/{id}", 424242L)
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.errorCode").value("RESOURCE_NOT_FOUND"));
    }

    @Test
    void adminCreatesDepartmentAndItIsPersisted() throws Exception {
        mockMvc.perform(post("/api/departments")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                request(DepartmentCode.ENVIRONMENT, "Environment Department"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.code").value("ENVIRONMENT"))
                .andExpect(jsonPath("$.data.active").value(true));

        assertThat(departmentRepository.existsByCode(DepartmentCode.ENVIRONMENT)).isTrue();
    }

    @Test
    void duplicateDepartmentCodeIsRejected() throws Exception {
        createDepartment(DepartmentCode.MUNICIPAL, "Municipal");

        mockMvc.perform(post("/api/departments")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                request(DepartmentCode.MUNICIPAL, "Municipal Again"))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.errorCode").value("CONFLICT"));
    }

    @Test
    void invalidDepartmentPayloadIsRejected() throws Exception {
        DepartmentRequest invalid = request(DepartmentCode.PUBLIC, "");
        invalid.setContactEmail("nope");

        mockMvc.perform(post("/api/departments")
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.contactEmail").exists());
    }

    @Test
    void adminUpdatesDepartment() throws Exception {
        Department department = createDepartment(DepartmentCode.DISASTER_MANAGEMENT, "Disaster");

        mockMvc.perform(put("/api/departments/{id}", department.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                request(DepartmentCode.DISASTER_MANAGEMENT, "Disaster Management"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Disaster Management"));

        assertThat(departmentRepository.findById(department.getId()).orElseThrow().getName())
                .isEqualTo("Disaster Management");
    }

    @Test
    void adminDeactivatesAndReactivatesDepartment() throws Exception {
        Department department = createDepartment(DepartmentCode.AMBULANCE, "Ambulance Services");

        mockMvc.perform(patch("/api/departments/{id}/deactivate", department.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(false));

        mockMvc.perform(patch("/api/departments/{id}/activate", department.getId())
                        .header(HttpHeaders.AUTHORIZATION, adminAuth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.active").value(true));

        assertThat(departmentRepository.findById(department.getId()).orElseThrow().isActive())
                .isTrue();
    }

    @Test
    void nonAdminCannotMutateDepartments() throws Exception {
        Department department = createDepartment(DepartmentCode.CITY_ADMINISTRATION, "City Admin");

        mockMvc.perform(post("/api/departments")
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                request(DepartmentCode.POLICE, "Police"))))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));

        mockMvc.perform(patch("/api/departments/{id}/deactivate", department.getId())
                        .header(HttpHeaders.AUTHORIZATION, citizenAuth))
                .andExpect(status().isForbidden());
    }
}
