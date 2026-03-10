package com.example.crudlogin.service;

import com.example.crudlogin.dto.ChangePasswordRequest;
import com.example.crudlogin.dto.UserDto;
import com.example.crudlogin.exception.BadRequestException;
import com.example.crudlogin.exception.ResourceNotFoundException;
import com.example.crudlogin.exception.UserAlreadyExistsException;
import com.example.crudlogin.model.ERole;
import com.example.crudlogin.model.Role;
import com.example.crudlogin.model.User;
import com.example.crudlogin.repository.EmailVerificationTokenRepository;
import com.example.crudlogin.repository.RoleRepository;
import com.example.crudlogin.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.util.*;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private EmailVerificationTokenRepository emailVerificationTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    private User mockUser;
    private UserDto mockUserDto;
    private Role mockRole;

    @BeforeEach
    void setUp() {
        mockRole = new Role();
        mockRole.setId(1L);
        mockRole.setName(ERole.ROLE_USER);

        mockUser = new User();
        mockUser.setId(1L);
        mockUser.setUsername("testuser");
        mockUser.setEmail("test@test.com");
        mockUser.setPassword("$2a$10$encodedpassword");
        mockUser.setRoles(new HashSet<>(Set.of(mockRole)));
        mockUser.setIsActive(true);

        mockUserDto = new UserDto();
        mockUserDto.setUsername("testuser");
        mockUserDto.setEmail("test@test.com");
        mockUserDto.setPassword("password123");
    }

    // =========================================================
    // registerUser
    // =========================================================

    @Test
    void registerUser_Success() {
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@test.com")).thenReturn(false);
        when(roleRepository.findByName(ERole.ROLE_USER)).thenReturn(Optional.of(mockRole));
        when(passwordEncoder.encode("password123")).thenReturn("$2a$10$encodedpassword");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        UserDto result = userService.registerUser(mockUserDto);

        assertThat(result).isNotNull();
        assertThat(result.getUsername()).isEqualTo("testuser");
        assertThat(result.getEmail()).isEqualTo("test@test.com");
        verify(userRepository, times(1)).save(any(User.class));
        verify(passwordEncoder, times(1)).encode("password123");
    }

    @Test
    void registerUser_DuplicateUsername_ThrowsUserAlreadyExistsException() {
        when(userRepository.existsByUsername("testuser")).thenReturn(true);

        assertThatThrownBy(() -> userService.registerUser(mockUserDto))
                .isInstanceOf(UserAlreadyExistsException.class)
                .hasMessageContaining("testuser");

        verify(userRepository, never()).save(any());
    }

    @Test
    void registerUser_DuplicateEmail_ThrowsUserAlreadyExistsException() {
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@test.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.registerUser(mockUserDto))
                .isInstanceOf(UserAlreadyExistsException.class)
                .hasMessageContaining("test@test.com");

        verify(userRepository, never()).save(any());
    }

    @Test
    void registerUser_RoleNotFound_ThrowsResourceNotFoundException() {
        when(userRepository.existsByUsername("testuser")).thenReturn(false);
        when(userRepository.existsByEmail("test@test.com")).thenReturn(false);
        when(roleRepository.findByName(ERole.ROLE_USER)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.registerUser(mockUserDto))
                .isInstanceOf(RuntimeException.class);
    }

    // =========================================================
    // getUserById
    // =========================================================

    @Test
    void getUserById_Found_ReturnsDto() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));

        UserDto result = userService.getUserById(1L);

        assertThat(result).isNotNull();
        assertThat(result.getId()).isEqualTo(1L);
        assertThat(result.getUsername()).isEqualTo("testuser");
        assertThat(result.getEmail()).isEqualTo("test@test.com");
        assertThat(result.getRoles()).contains("ROLE_USER");
    }

    @Test
    void getUserById_NotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");
    }

    // =========================================================
    // getUserByUsername
    // =========================================================

    @Test
    void getUserByUsername_Found_ReturnsDto() {
        when(userRepository.findByUsername("testuser")).thenReturn(Optional.of(mockUser));

        UserDto result = userService.getUserByUsername("testuser");

        assertThat(result.getUsername()).isEqualTo("testuser");
    }

    @Test
    void getUserByUsername_NotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findByUsername("nobody")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getUserByUsername("nobody"))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("nobody");
    }

    // =========================================================
    // getAllUsers
    // =========================================================

    @Test
    void getAllUsers_ReturnsAllUsers() {
        User user2 = new User();
        user2.setId(2L);
        user2.setUsername("user2");
        user2.setEmail("user2@test.com");
        user2.setPassword("encoded");
        user2.setRoles(new HashSet<>(Set.of(mockRole)));
        user2.setIsActive(true);

        Pageable pageable = PageRequest.of(0, 20);
        when(userRepository.findAll(pageable))
                .thenReturn(new PageImpl<>(List.of(mockUser, user2)));

        List<UserDto> result = userService.getAllUsers(pageable).getContent();

        assertThat(result).hasSize(2);
        assertThat(result).extracting(UserDto::getUsername)
                .containsExactlyInAnyOrder("testuser", "user2");
    }

    @Test
    void getAllUsers_EmptyList_ReturnsEmptyList() {
        Pageable pageable = PageRequest.of(0, 20);
        when(userRepository.findAll(pageable))
                .thenReturn(new PageImpl<>(Collections.emptyList()));

        List<UserDto> result = userService.getAllUsers(pageable).getContent();

        assertThat(result).isEmpty();
    }

    // =========================================================
    // updateUser
    // =========================================================

    @Test
    void updateUser_EmailChange_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(userRepository.existsByEmail("new@test.com")).thenReturn(false);
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        UserDto updateDto = new UserDto();
        updateDto.setEmail("new@test.com");

        UserDto result = userService.updateUser(1L, updateDto);

        assertThat(result).isNotNull();
        verify(userRepository).save(any(User.class));
    }

    @Test
    void updateUser_SameEmail_NoChange() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        UserDto updateDto = new UserDto();
        updateDto.setEmail("test@test.com"); // same as existing

        userService.updateUser(1L, updateDto);

        verify(userRepository, never()).existsByEmail(any());
    }

    @Test
    void updateUser_DuplicateEmail_ThrowsUserAlreadyExistsException() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(userRepository.existsByEmail("taken@test.com")).thenReturn(true);

        UserDto updateDto = new UserDto();
        updateDto.setEmail("taken@test.com");

        assertThatThrownBy(() -> userService.updateUser(1L, updateDto))
                .isInstanceOf(UserAlreadyExistsException.class)
                .hasMessageContaining("taken@test.com");
    }

    @Test
    void updateUser_NotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.updateUser(99L, new UserDto()))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateUser_PasswordChange_EncodesNewPassword() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.encode("newpassword")).thenReturn("$2a$10$newencoded");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        UserDto updateDto = new UserDto();
        updateDto.setPassword("newpassword");

        userService.updateUser(1L, updateDto);

        verify(passwordEncoder).encode("newpassword");
    }

    // =========================================================
    // changePassword
    // =========================================================

    @Test
    void changePassword_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("password123", "$2a$10$encodedpassword")).thenReturn(true);
        when(passwordEncoder.encode("newpassword456")).thenReturn("$2a$10$newencoded");
        when(userRepository.save(any(User.class))).thenReturn(mockUser);

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("password123");
        request.setNewPassword("newpassword456");
        request.setConfirmPassword("newpassword456");

        assertThatNoException().isThrownBy(() -> userService.changePassword(1L, request));
        verify(userRepository).save(any(User.class));
    }

    @Test
    void changePassword_PasswordMismatch_ThrowsBadRequestException() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("password123", "$2a$10$encodedpassword")).thenReturn(true);

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("password123");
        request.setNewPassword("newpassword456");
        request.setConfirmPassword("differentpassword");

        assertThatThrownBy(() -> userService.changePassword(1L, request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("do not match");

        verify(userRepository, never()).save(any());
    }

    @Test
    void changePassword_WrongCurrentPassword_ThrowsBadRequestException() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        when(passwordEncoder.matches("wrongpassword", "$2a$10$encodedpassword")).thenReturn(false);

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("wrongpassword");
        request.setNewPassword("newpassword456");
        request.setConfirmPassword("newpassword456");

        assertThatThrownBy(() -> userService.changePassword(1L, request))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("Current password is incorrect");
    }

    @Test
    void changePassword_UserNotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        ChangePasswordRequest request = new ChangePasswordRequest();
        request.setCurrentPassword("password123");
        request.setNewPassword("newpassword456");
        request.setConfirmPassword("newpassword456");

        assertThatThrownBy(() -> userService.changePassword(99L, request))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    // =========================================================
    // deleteUser
    // =========================================================

    @Test
    void deleteUser_Exists_Success() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(mockUser));
        doNothing().when(userRepository).delete(mockUser);

        assertThatNoException().isThrownBy(() -> userService.deleteUser(1L));
        verify(userRepository, times(1)).delete(mockUser);
    }

    @Test
    void deleteUser_NotFound_ThrowsResourceNotFoundException() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.deleteUser(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("99");

        verify(userRepository, never()).delete(any());
    }
}
