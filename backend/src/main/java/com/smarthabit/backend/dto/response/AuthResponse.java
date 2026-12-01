package com.smarthabit.backend.dto.response;

import com.smarthabit.backend.entity.User;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String userId;
    private String email;
    private String fullName;
    private String avatar;
    private String avatarColor;
    private String bio;
    private Instant createdAt;
    private User.UserOnboarding onboarding;
}
