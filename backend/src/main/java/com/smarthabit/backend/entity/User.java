package com.smarthabit.backend.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {
    @Id
    private String id;

    @JsonProperty("_id")
    public String get_id() {
        return id;
    }

    @JsonProperty("name")
    public String getName() {
        return fullName != null ? fullName : "";
    }

    @Indexed(unique = true)
    private String email;

    private String password;

    private String fullName;

    private String avatar;
    private String avatarColor;
    private String bio;

    @Builder.Default
    private String role = "ROLE_USER";

    private UserOnboarding onboarding;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserOnboarding {
        @Builder.Default
        private boolean completed = false;

        @Builder.Default
        private List<String> goals = new ArrayList<>();

        private String priorityReason;

        @Builder.Default
        private String level = "moderate";

        @Builder.Default
        private List<String> reminderSlots = new ArrayList<>(List.of("morning", "evening"));
    }
}
