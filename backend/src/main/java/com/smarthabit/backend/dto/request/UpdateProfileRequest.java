package com.smarthabit.backend.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(max = 80) String fullName,
        @Size(max = 160) String bio,
        @Pattern(regexp = "(?:#[0-9a-fA-F]{6})?") String avatarColor
) {}
