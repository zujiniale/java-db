package com.example.crudlogin.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import javax.validation.constraints.Email;
import javax.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Set;

/**
 * Data Transfer Object for User entity.
 * Used for transferring user data in API requests and responses.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class UserDto {

    private Long id;

    @NotBlank(message = "Username cannot be blank", groups = OnCreate.class)
    private String username;

    @NotBlank(message = "Email cannot be blank", groups = OnCreate.class)
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password cannot be blank", groups = OnCreate.class)
    private String password;

    private Set<String> roles;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    private Boolean isActive;

    private Boolean isEmailVerified;

    /** Validation group for creation only */
    public interface OnCreate {}
}
