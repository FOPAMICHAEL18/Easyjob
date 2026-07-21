package com.galand.prestavice.auth;

import com.galand.prestavice.security.JwtService;
import com.galand.prestavice.user.RoleMapper;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserMapper;
import com.galand.prestavice.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthResponseDTO register(RegisterRequestDTO dto) {
        if ("admin".equalsIgnoreCase(dto.getRole())) {
            throw new IllegalArgumentException("La création d'un compte admin est réservée à l'équipe EasyJob");
        }
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Un compte existe déjà avec cet email");
        }
        if (userRepository.existsByPhone(dto.getPhone())) {
            throw new IllegalArgumentException("Un compte existe déjà avec ce numéro");
        }

        String[] parts = dto.getName().trim().split("\\s+", 2);
        String firstname = parts[0];
        String lastname = parts.length > 1 ? parts[1] : parts[0];

        User user = User.builder()
                .firstname(firstname)
                .lastname(lastname)
                .email(dto.getEmail())
                .phone(dto.getPhone())
                .password(passwordEncoder.encode(dto.getPassword()))
                .userRole(RoleMapper.toBackend(dto.getRole()))
                .quizPassed(false)
                .active(true)
                .build();

        User saved = userRepository.save(user);
        log.info("Nouvel utilisateur inscrit : {} ({})", saved.getEmail(), saved.getUserRole());

        String token = jwtService.generateToken(saved);
        return new AuthResponseDTO(token, userMapper.toDTO(saved));
    }

    public AuthResponseDTO login(LoginRequestDTO dto) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword())
            );
        } catch (Exception e) {
            throw new BadCredentialsException("Email ou mot de passe incorrect");
        }

        User user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Email ou mot de passe incorrect"));

        String token = jwtService.generateToken(user);
        return new AuthResponseDTO(token, userMapper.toDTO(user));
    }
}
