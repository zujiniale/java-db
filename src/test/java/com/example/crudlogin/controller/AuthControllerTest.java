package com.example.crudlogin.controller;

import com.example.crudlogin.dto.UserDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("dev")
@Transactional
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String adminToken;
    private String userToken;

    // ─────────────────────────────────────────────
    // Setup — obtain tokens from seeded users
    // ─────────────────────────────────────────────

    @BeforeEach
    void setUp() throws Exception {
        adminToken = loginAndGetToken("admin", "password123");
        userToken  = loginAndGetToken("user1", "password123");
    }

    private String loginAndGetToken(String username, String password) throws Exception {
        String body = objectMapper.writeValueAsString(
            Map.of("username", username, "password", password)
        );
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andReturn();

        Map<?, ?> response = objectMapper.readValue(
            result.getResponse().getContentAsString(), Map.class
        );
        return (String) response.get("token");
    }

    // ─────────────────────────────────────────────
    // POST /api/auth/register
    // ─────────────────────────────────────────────

    @Test
    void register_validUser_returns201() throws Exception {
        UserDto dto = new UserDto();
        dto.setUsername("newuser");
        dto.setEmail("newuser@example.com");
        dto.setPassword("secret99");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.message").value("User registered successfully"));
    }

    @Test
    void register_duplicateUsername_returns409() throws Exception {
        UserDto dto = new UserDto();
        dto.setUsername("admin");          // already seeded
        dto.setEmail("unique@example.com");
        dto.setPassword("secret99");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void register_duplicateEmail_returns409() throws Exception {
        // First register a user to occupy the email
        UserDto first = new UserDto();
        first.setUsername("firstuser");
        first.setEmail("taken@example.com");
        first.setPassword("secret99");
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(first)))
            .andExpect(status().isCreated());

        // Second registration with same email
        UserDto second = new UserDto();
        second.setUsername("seconduser");
        second.setEmail("taken@example.com");
        second.setPassword("secret99");
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(second)))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.success").value(false));
    }

    @Test
    void register_blankFields_returns400() throws Exception {
        UserDto dto = new UserDto();
        // all fields left null / blank

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.username").exists())
            .andExpect(jsonPath("$.errors.email").exists())
            .andExpect(jsonPath("$.errors.password").exists());
    }

    // ─────────────────────────────────────────────
    // POST /api/auth/login
    // ─────────────────────────────────────────────

    @Test
    void login_validCredentials_returns200WithToken() throws Exception {
        String body = objectMapper.writeValueAsString(
            Map.of("username", "admin", "password", "password123")
        );
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void login_wrongPassword_returns401() throws Exception {
        String body = objectMapper.writeValueAsString(
            Map.of("username", "admin", "password", "wrongpassword")
        );
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void login_nonexistentUser_returns401() throws Exception {
        String body = objectMapper.writeValueAsString(
            Map.of("username", "ghostuser", "password", "password123")
        );
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isUnauthorized());
    }

    // ─────────────────────────────────────────────
    // GET /api/users — auth & role guards
    // ─────────────────────────────────────────────

    @Test
    void getUsers_noToken_returns403() throws Exception {
        mockMvc.perform(get("/api/users"))
            .andExpect(status().isForbidden());
    }

    @Test
    void getUsers_userRole_returns403() throws Exception {
        mockMvc.perform(get("/api/users")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());
    }

    @Test
    void getUsers_adminRole_returns200() throws Exception {
        mockMvc.perform(get("/api/users")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content", hasSize(greaterThanOrEqualTo(1))));
    }

    // ─────────────────────────────────────────────
    // GET /api/users/{id}
    // ─────────────────────────────────────────────

    @Test
    void getUserById_validToken_returns200() throws Exception {
        mockMvc.perform(get("/api/users/1")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.username").value("admin"));
    }

    @Test
    void getUserById_notFound_returns404() throws Exception {
        mockMvc.perform(get("/api/users/9999")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.success").value(false));
    }

    // ─────────────────────────────────────────────
    // PUT /api/users/{id} — self-auth guard
    // ─────────────────────────────────────────────

    @Test
    void updateUser_selfUpdate_returns200() throws Exception {
        // user1 updates their own account (id=2 from seed)
        UserDto dto = new UserDto();
        dto.setEmail("user1updated@example.com");

        mockMvc.perform(put("/api/users/2")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isOk());
    }

    @Test
    void updateUser_otherUserAsNonAdmin_returns403() throws Exception {
        // user1 tries to update user2 (id=3)
        UserDto dto = new UserDto();
        dto.setEmail("hack@example.com");

        mockMvc.perform(put("/api/users/3")
                .header("Authorization", "Bearer " + userToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(dto)))
            .andExpect(status().isForbidden());
    }

    // ─────────────────────────────────────────────
    // DELETE /api/users/{id} — ADMIN only
    // ─────────────────────────────────────────────

    @Test
    void deleteUser_asAdmin_returns200() throws Exception {
        mockMvc.perform(delete("/api/users/3")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk());
    }

    @Test
    void deleteUser_asUser_returns403() throws Exception {
        mockMvc.perform(delete("/api/users/3")
                .header("Authorization", "Bearer " + userToken))
            .andExpect(status().isForbidden());
    }
}
