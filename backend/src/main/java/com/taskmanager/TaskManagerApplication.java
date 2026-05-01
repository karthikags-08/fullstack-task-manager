package com.taskmanager;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.taskmanager.model.enums.UserRole;
import com.taskmanager.repository.UserRepository;
import com.taskmanager.model.entity.User;   // ✅ FIX ADDED

@SpringBootApplication
@EnableJpaAuditing
@EnableScheduling
public class TaskManagerApplication {

    public static void main(String[] args) {
        SpringApplication.run(TaskManagerApplication.class, args);
    }

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {

            if (!userRepository.existsByUsername("demo")) {

                User user = User.builder()
                        .username("demo")
                        .email("demo@test.com")
                        .password(passwordEncoder.encode("demo"))
                        .fullName("Demo User")
                        .role(UserRole.ROLE_USER)
                        .build();

                userRepository.save(user);
            }
        };
    }
}