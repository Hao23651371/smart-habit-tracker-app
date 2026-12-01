package com.smarthabit.backend.service;

import com.smarthabit.backend.dto.request.ChangePasswordRequest;
import com.smarthabit.backend.dto.request.LoginRequest;
import com.smarthabit.backend.dto.request.OnboardingRequest;
import com.smarthabit.backend.dto.request.RegisterRequest;
import com.smarthabit.backend.dto.request.UpdateProfileRequest;
import com.smarthabit.backend.dto.response.AuthResponse;
import com.smarthabit.backend.entity.User;
import com.smarthabit.backend.repository.UserRepository;
import com.smarthabit.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.mongodb.core.FindAndModifyOptions;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final MongoTemplate mongoTemplate;

    private static final String EMAIL_REGEX = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (email.isEmpty() || !email.matches(EMAIL_REGEX)) {
            throw new RuntimeException("Email không đúng định dạng!");
        }

        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email đã được sử dụng!");
        }

        User.UserOnboarding initialOnboarding = User.UserOnboarding.builder()
                .completed(false)
                .goals(new ArrayList<>())
                .level("moderate")
                .reminderSlots(new ArrayList<>(List.of("morning", "evening")))
                .build();

        User user = User.builder()
                .email(email)
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName() != null ? request.getFullName().trim() : "")
                .role("ROLE_USER")
                .onboarding(initialOnboarding)
                .build();

        User savedUser = userRepository.save(user);
        String token = jwtService.generateToken(savedUser.getId(), savedUser.getEmail());

        return AuthResponse.builder()
                .token(token)
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .fullName(savedUser.getFullName())
                .avatar(savedUser.getAvatar())
                .createdAt(savedUser.getCreatedAt())
                .onboarding(savedUser.getOnboarding())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String input = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (input.isEmpty()) {
            throw new RuntimeException("Vui lòng nhập email hoặc tên đăng nhập!");
        }

        String searchEmail = input.contains("@") ? input : input + "@gmail.com";

        Optional<User> userOpt = userRepository.findByEmail(searchEmail)
                .or(() -> userRepository.findByEmail(input));

        if (userOpt.isEmpty()) {
            if ("annguyen@gmail.com".equals(searchEmail) || "annguyen".equals(input)) {
                userOpt = userRepository.findByEmail("an.nguyen@gmail.com")
                        .or(() -> userRepository.findByEmail("an.nguyen@example.com"));
            } else if ("an.nguyen@gmail.com".equals(searchEmail)) {
                userOpt = userRepository.findByEmail("annguyen@gmail.com")
                        .or(() -> userRepository.findByEmail("an.nguyen@example.com"));
            } else if ("an.nguyen@example.com".equals(searchEmail)) {
                userOpt = userRepository.findByEmail("annguyen@gmail.com")
                        .or(() -> userRepository.findByEmail("an.nguyen@gmail.com"));
            }
        }

        User user = userOpt.orElseThrow(() -> new RuntimeException("Tài khoản hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Tài khoản hoặc mật khẩu không chính xác");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail());

        User.UserOnboarding resolvedOnboarding = user.getOnboarding() != null
                ? user.getOnboarding()
                : User.UserOnboarding.builder()
                        .completed(true)
                        .goals(new ArrayList<>())
                        .level("moderate")
                        .reminderSlots(new ArrayList<>(List.of("morning", "evening")))
                        .build();

        return AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .avatar(user.getAvatar())
                .avatarColor(user.getAvatarColor())
                .bio(user.getBio())
                .createdAt(user.getCreatedAt())
                .onboarding(resolvedOnboarding)
                .build();
    }

    public AuthResponse getProfile(User currentUser) {
        User.UserOnboarding resolvedOnboarding = currentUser.getOnboarding() != null
                ? currentUser.getOnboarding()
                : User.UserOnboarding.builder()
                        .completed(true)
                        .goals(new ArrayList<>())
                        .level("moderate")
                        .reminderSlots(new ArrayList<>(List.of("morning", "evening")))
                        .build();

        return AuthResponse.builder()
                .userId(currentUser.getId())
                .email(currentUser.getEmail())
                .fullName(currentUser.getFullName())
                .avatar(currentUser.getAvatar())
                .avatarColor(currentUser.getAvatarColor())
                .bio(currentUser.getBio())
                .createdAt(currentUser.getCreatedAt())
                .onboarding(resolvedOnboarding)
                .build();
    }

    public AuthResponse updateProfile(User currentUser, UpdateProfileRequest request) {
        User savedUser = mongoTemplate.findAndModify(
                Query.query(Criteria.where("id").is(currentUser.getId())),
                new Update()
                        .set("fullName", request.fullName().strip())
                        .set("bio", request.bio() == null ? "" : request.bio().strip())
                        .set("avatarColor", request.avatarColor() == null ? "" : request.avatarColor()),
                FindAndModifyOptions.options().returnNew(true),
                User.class
        );
        if (savedUser == null) {
            throw new IllegalStateException("Không tìm thấy tài khoản.");
        }
        return getProfile(savedUser);
    }

    public AuthResponse updateOnboarding(User currentUser, OnboardingRequest request) {
        if (currentUser == null) {
            throw new RuntimeException("Vui lòng đăng nhập lại để thực hiện!");
        }

        String level = (request.getLevel() != null && List.of("gentle", "moderate", "challenging").contains(request.getLevel()))
                ? request.getLevel()
                : "moderate";

        List<String> goals = request.getGoals() != null
                ? new ArrayList<>(request.getGoals())
                : new ArrayList<>();

        List<String> reminderSlots = (request.getReminderSlots() != null && !request.getReminderSlots().isEmpty())
                ? new ArrayList<>(request.getReminderSlots())
                : new ArrayList<>(List.of("morning", "evening"));

        User.UserOnboarding onboarding = User.UserOnboarding.builder()
                .completed(request.getCompleted() == null || request.getCompleted())
                .goals(goals)
                .priorityReason(request.getPriorityReason())
                .level(level)
                .reminderSlots(reminderSlots)
                .build();

        currentUser.setOnboarding(onboarding);
        User saved = userRepository.save(currentUser);

        return AuthResponse.builder()
                .userId(saved.getId())
                .email(saved.getEmail())
                .fullName(saved.getFullName())
                .avatar(saved.getAvatar())
                .createdAt(saved.getCreatedAt())
                .onboarding(saved.getOnboarding())
                .build();
    }

    public void changePassword(User currentUser, ChangePasswordRequest request) {
        if (currentUser == null) {
            throw new RuntimeException("Vui lòng đăng nhập lại để thực hiện!");
        }
        if (!passwordEncoder.matches(request.getOldPassword(), currentUser.getPassword())) {
            throw new RuntimeException("Mật khẩu hiện tại không chính xác!");
        }
        if (passwordEncoder.matches(request.getNewPassword(), currentUser.getPassword())) {
            throw new RuntimeException("Mật khẩu mới không được trùng với mật khẩu hiện tại!");
        }
        currentUser.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(currentUser);
    }
}
