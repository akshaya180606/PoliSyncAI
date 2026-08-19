package com.polisync.polisync.service;

import com.polisync.polisync.dto.auth.AuthResponse;
import com.polisync.polisync.dto.auth.LoginRequest;
import com.polisync.polisync.dto.auth.RefreshRequest;
import com.polisync.polisync.dto.auth.RegisterRequest;
import com.polisync.polisync.dto.user.UserResponse;
import com.polisync.polisync.entity.AuditAction;
import com.polisync.polisync.entity.RefreshToken;
import com.polisync.polisync.entity.User;
import com.polisync.polisync.exception.BadRequestException;
import com.polisync.polisync.exception.ConflictException;
import com.polisync.polisync.exception.ResourceNotFoundException;
import com.polisync.polisync.repository.DepartmentRepository;
import com.polisync.polisync.repository.RefreshTokenRepository;
import com.polisync.polisync.repository.UserRepository;
import com.polisync.polisync.security.JwtProperties;
import com.polisync.polisync.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final JwtProperties jwtProperties;
    private final AuthenticationManager authenticationManager;
    private final AuditLogService auditLogService;

    @Transactional
    public AuthResponse register(RegisterRequest request, String ipAddress) {
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new ConflictException("Email already registered: " + request.getEmail());
        }

        User user = User.builder()
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(request.getEmail().toLowerCase().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .role(request.getRole())
                .active(true)
                .build();

        // Assign department based on role if departments exist
        departmentRepository.findByCode(roleToDepartmentCode(request.getRole()))
                .ifPresent(user::setDepartment);

        userRepository.save(user);
        log.info("New user registered: {} with role {}", user.getEmail(), user.getRole());

        auditLogService.log(user, AuditAction.REGISTER, "User", user.getId().toString(),
                ipAddress, null);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().toLowerCase().trim(),
                        request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail().toLowerCase().trim())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getEmail()));

        user.setLastLoginAt(Instant.now());
        userRepository.save(user);

        // Revoke old refresh tokens for this user
        refreshTokenRepository.revokeAllByUser(user);

        auditLogService.log(user, AuditAction.LOGIN, "User", user.getId().toString(),
                ipAddress, null);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest request) {
        RefreshToken stored = refreshTokenRepository.findByToken(request.getRefreshToken())
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));

        if (stored.isRevoked()) {
            throw new BadRequestException("Refresh token has been revoked");
        }
        if (stored.isExpired()) {
            throw new BadRequestException("Refresh token has expired");
        }

        // Rotate: revoke old, issue new
        stored.setRevoked(true);
        refreshTokenRepository.save(stored);

        User user = stored.getUser();
        return buildAuthResponse(user);
    }

    @Transactional
    public void logout(User user) {
        refreshTokenRepository.revokeAllByUser(user);
        auditLogService.log(user, AuditAction.LOGOUT, "User", user.getId().toString());
    }

    private AuthResponse buildAuthResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String rawRefreshToken = UUID.randomUUID().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(rawRefreshToken)
                .expiresAt(Instant.now().plusMillis(jwtProperties.getRefreshExpirationMs()))
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(rawRefreshToken)
                .accessExpiresIn(jwtProperties.getAccessExpirationMs())
                .user(UserResponse.from(user))
                .build();
    }

    private com.polisync.polisync.entity.DepartmentCode roleToDepartmentCode(
            com.polisync.polisync.entity.UserRole role) {
        return switch (role) {
            case POLICE_OFFICER -> com.polisync.polisync.entity.DepartmentCode.POLICE;
            case TRAFFIC_OFFICER -> com.polisync.polisync.entity.DepartmentCode.TRAFFIC;
            case MUNICIPAL_OFFICER -> com.polisync.polisync.entity.DepartmentCode.MUNICIPAL;
            case HOSPITAL_ADMIN -> com.polisync.polisync.entity.DepartmentCode.HEALTHCARE;
            case AMBULANCE_DRIVER -> com.polisync.polisync.entity.DepartmentCode.AMBULANCE;
            case ENVIRONMENTAL_OFFICER -> com.polisync.polisync.entity.DepartmentCode.ENVIRONMENT;
            case DISASTER_MANAGEMENT_OFFICER ->
                    com.polisync.polisync.entity.DepartmentCode.DISASTER_MANAGEMENT;
            case CITY_COMMISSIONER -> com.polisync.polisync.entity.DepartmentCode.CITY_ADMINISTRATION;
            case SYSTEM_ADMIN -> com.polisync.polisync.entity.DepartmentCode.CITY_ADMINISTRATION;
            default -> com.polisync.polisync.entity.DepartmentCode.PUBLIC;
        };
    }
}
