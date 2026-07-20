package com.galand.prestavice.user;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class UserRepositoryTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private UserRepository userRepository;

    private User savedUser;

    @BeforeEach
    void setUp() {
        savedUser = entityManager.persistAndFlush(
                User.builder()
                        .firstname("Jean")
                        .lastname("Dupont")
                        .phone("699000001")
                        .email("jean.dupont@example.com")
                        .password("$2a$10$hashedpasswordvalue")
                        .picture("photo.png")
                        .userRole(UserRole.ROLE_USER)
                        .quizPassed(false)
                        .active(true)
                        .build()
        );
    }

    @Test
    void should_find_user_when_given_id() {
        Optional<User> result = userRepository.findById(savedUser.getId());

        assertThat(result).isPresent();
        assertThat(result.get().getFirstname()).isEqualTo("Jean");
        assertThat(result.get().getPhone()).isEqualTo("699000001");
        assertThat(result.get().getUserRole()).isEqualTo(UserRole.ROLE_USER);
    }

    @Test
    void should_find_user_by_email() {
        Optional<User> result = userRepository.findByEmail("jean.dupont@example.com");
        assertThat(result).isPresent();
        assertThat(result.get().getPhone()).isEqualTo("699000001");
    }

    @Test
    void should_save_user_when_created() {
        User userToSave = User.builder()
                .firstname("Marie")
                .lastname("Martin")
                .phone("699000002")
                .email("marie.martin@example.com")
                .password("pass456")
                .userRole(UserRole.ROLE_ARTISAN)
                .build();

        User result = userRepository.save(userToSave);
        entityManager.flush();

        assertThat(result.getId()).isNotNull();
        assertThat(result.getUserRole()).isEqualTo(UserRole.ROLE_ARTISAN);
        assertThat(result.getCreatedAt()).isNotNull();
    }

    @Test
    void should_find_all_users() {
        entityManager.persistAndFlush(
                User.builder()
                        .firstname("Paul")
                        .lastname("Biya")
                        .phone("699000003")
                        .email("paul.biya@example.com")
                        .password("pass789")
                        .userRole(UserRole.ROLE_ADMIN)
                        .build()
        );

        List<User> users = userRepository.findAll();

        assertThat(users).hasSize(2);
        assertThat(users)
                .extracting(User::getPhone)
                .containsExactlyInAnyOrder("699000001", "699000003");
    }

    @Test
    void should_delete_user() {
        Integer idToDelete = savedUser.getId();

        userRepository.deleteById(idToDelete);
        entityManager.flush();

        User deleted = entityManager.find(User.class, idToDelete);
        assertThat(deleted).isNull();
    }
}
