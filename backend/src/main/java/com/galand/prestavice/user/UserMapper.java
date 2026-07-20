package com.galand.prestavice.user;

import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class UserMapper {

    private final PasswordEncoder passwordEncoder;

    public UserDTO toDTO(User user) {
        if (user == null) return null;

        return UserDTO.builder()
                .id(user.getId())
                .firstname(user.getFirstname())
                .lastname(user.getLastname())
                .phone(user.getPhone())
                .email(user.getEmail())
                .picture(user.getPicture())
                .role(RoleMapper.toFrontend(user.getUserRole()))
                .quizPassed(user.isQuizPassed())
                .build();
    }

    public User toEntity(CreateUserDTO dto) {
        if (dto == null) return null;

        User user = new User();
        user.setFirstname(dto.getFirstname());
        user.setLastname(dto.getLastname());
        user.setPhone(dto.getPhone());
        user.setEmail(dto.getEmail());
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setPicture(dto.getPicture());
        user.setUserRole(RoleMapper.toBackend(dto.getRole()));
        user.setActive(true);
        user.setQuizPassed(false);

        return user;
    }

    public List<UserDTO> toDTOList(List<User> userList) {
        return userList.stream()
                .map(this::toDTO)
                .toList();
    }
}
