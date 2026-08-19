package com.polisync.polisync.security;

import com.polisync.polisync.AbstractIntegrationTest;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.entity.UserRole;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SecurityErrorHandlingIntegrationTest extends AbstractIntegrationTest {

    @Test
    void missingTokenReturns401WithJsonBody() throws Exception {
        mockMvc.perform(get("/api/admin/users"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errorCode").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").value("Authentication required"));
    }

    @Test
    void invalidTokenReturns401WithExplanation() throws Exception {
        mockMvc.perform(get("/api/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer not-a-real-token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.errorCode").value("UNAUTHORIZED"))
                .andExpect(jsonPath("$.message").value("Invalid or expired access token"));
    }

    @Test
    void authenticatedButUnauthorisedReturns403WithJsonBody() throws Exception {
        User citizen = createUser("citizen@polisync.ai", UserRole.CITIZEN);

        mockMvc.perform(get("/api/admin/users")
                        .header(HttpHeaders.AUTHORIZATION, bearerFor(citizen)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.success").value(false))
                .andExpect(jsonPath("$.errorCode").value("FORBIDDEN"));
    }

    @Test
    void authenticatedUserCanReachPermittedEndpoint() throws Exception {
        User citizen = createUser("reader@polisync.ai", UserRole.CITIZEN);

        mockMvc.perform(get("/api/users/profile")
                        .header(HttpHeaders.AUTHORIZATION, bearerFor(citizen)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("reader@polisync.ai"));
    }
}
