package com.galand.prestavice.auth;

import com.galand.prestavice.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Test d'INTÉGRATION (par opposition aux tests unitaires) : démarre le
 * contexte Spring Boot complet (sécurité, filtres JWT, base H2 de test) et
 * appelle l'API par de vraies requêtes HTTP, exactement comme le ferait le
 * frontend. C'est le test qui valide concrètement la Phase 5 (connexion
 * React <-> Java) côté backend : si la chaîne JWT / BCrypt / CORS / DTO
 * est cassée quelque part, ce test échoue.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class AuthControllerIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Autowired
    private UserRepository userRepository;

    @AfterEach
    void cleanUp() {
        userRepository.deleteAll();
    }

    private RegisterRequestDTO validRegisterPayload(String email) {
        RegisterRequestDTO dto = new RegisterRequestDTO();
        dto.setName("Alice Testeuse");
        dto.setEmail(email);
        dto.setPhone("699000111");
        dto.setPassword("motdepasse123");
        dto.setRole("client");
        return dto;
    }

    @Test
    void register_should_return_a_jwt_and_the_created_user() {
        ResponseEntity<AuthResponseDTO> response = restTemplate.postForEntity(
                "/api/v1/auth/register", validRegisterPayload("alice@test.com"), AuthResponseDTO.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.CREATED);
        assertThat(response.getBody()).isNotNull();
        assertThat(response.getBody().getToken()).isNotBlank();
        assertThat(response.getBody().getUser().getEmail()).isEqualTo("alice@test.com");
        assertThat(response.getBody().getUser().getRole()).isEqualTo("client");
        // Le mot de passe ne doit JAMAIS être renvoyé au client (@JsonIgnore sur User.password)
        assertThat(response.getBody().toString()).doesNotContain("motdepasse123");
    }

    @Test
    void register_should_reject_a_duplicate_email_with_400() {
        restTemplate.postForEntity("/api/v1/auth/register", validRegisterPayload("bob@test.com"), AuthResponseDTO.class);

        ResponseEntity<String> secondAttempt = restTemplate.postForEntity(
                "/api/v1/auth/register", validRegisterPayload("bob@test.com"), String.class);

        assertThat(secondAttempt.getStatusCode()).isEqualTo(HttpStatus.BAD_REQUEST);
        assertThat(secondAttempt.getBody()).contains("existe déjà");
    }

    @Test
    void login_with_correct_credentials_should_return_a_valid_token() {
        restTemplate.postForEntity("/api/v1/auth/register", validRegisterPayload("carla@test.com"), AuthResponseDTO.class);

        LoginRequestDTO login = new LoginRequestDTO();
        login.setEmail("carla@test.com");
        login.setPassword("motdepasse123");

        ResponseEntity<AuthResponseDTO> response = restTemplate.postForEntity("/api/v1/auth/login", login, AuthResponseDTO.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody().getToken()).isNotBlank();
    }

    @Test
    void login_with_wrong_password_should_return_401() {
        restTemplate.postForEntity("/api/v1/auth/register", validRegisterPayload("dan@test.com"), AuthResponseDTO.class);

        LoginRequestDTO login = new LoginRequestDTO();
        login.setEmail("dan@test.com");
        login.setPassword("mauvais-mot-de-passe");

        ResponseEntity<String> response = restTemplate.postForEntity("/api/v1/auth/login", login, String.class);

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.UNAUTHORIZED);
    }

    @Test
    void accessing_a_protected_endpoint_without_token_should_return_401_or_403() {
        ResponseEntity<String> response = restTemplate.getForEntity("/api/v1/users/1", String.class);

        assertThat(response.getStatusCode()).isIn(HttpStatus.UNAUTHORIZED, HttpStatus.FORBIDDEN);
    }

    @Test
    void accessing_a_protected_endpoint_with_a_valid_token_should_succeed() {
        ResponseEntity<AuthResponseDTO> registerResponse = restTemplate.postForEntity(
                "/api/v1/auth/register", validRegisterPayload("erwan@test.com"), AuthResponseDTO.class);
        String token = registerResponse.getBody().getToken();

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setBearerAuth(token);
        org.springframework.http.HttpEntity<Void> entity = new org.springframework.http.HttpEntity<>(headers);

        ResponseEntity<String> me = restTemplate.exchange("/api/v1/auth/me", org.springframework.http.HttpMethod.GET, entity, String.class);

        assertThat(me.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(me.getBody()).contains("erwan@test.com");
    }
}
