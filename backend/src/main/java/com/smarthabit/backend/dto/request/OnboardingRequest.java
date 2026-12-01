package com.smarthabit.backend.dto.request;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OnboardingRequest {
    private Boolean completed;
    private List<String> goals;
    @Size(max = 240)
    private String priorityReason;
    private String level;
    private List<String> reminderSlots;
}
