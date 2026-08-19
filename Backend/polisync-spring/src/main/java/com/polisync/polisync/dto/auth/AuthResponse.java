package com.polisync.polisync.dto.auth;

import com.polisync.polisync.dto.user.UserResponse;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private long accessExpiresIn;
    private UserResponse user;
}
