package com.galand.prestavice.request;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRole;
import com.galand.prestavice.ville.Town;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.data.domain.PageRequest;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Test d'INTÉGRATION au niveau repository : vérifie qu'une requête JPQL
 * personnalisée (countCompletedByArtisan) retourne le bon résultat contre
 * une vraie base H2 avec de vraies relations, pas seulement que le code
 * compile. C'est cette requête qui alimente le niveau (Apprenti/Compagnon/
 * Maître) et les badges affichés côté frontend — une erreur ici fausserait
 * silencieusement le Trust Score affiché aux clients.
 */
@DataJpaTest
class RequestRepositoryTest {

    @Autowired
    private TestEntityManager em;

    @Autowired
    private RequestRepository requestRepository;

    private Artisan artisan;
    private Artisan autreArtisan;

    @BeforeEach
    void setUp() {
        Town douala = em.persistAndFlush(Town.builder().name("Douala").build());
        Profession plomberie = em.persistAndFlush(
                Profession.builder().name("Plomberie").slug("plomberie").icon("wrench").priceRange("5K-20K").build());

        User client = em.persistAndFlush(User.builder()
                .firstname("Client").lastname("Un").phone("699000001").email("client1@test.com")
                .password("hash").userRole(UserRole.ROLE_USER).build());

        User artisanUser = em.persistAndFlush(User.builder()
                .firstname("Artisan").lastname("Un").phone("699000002").email("artisan1@test.com")
                .password("hash").userRole(UserRole.ROLE_ARTISAN).build());

        User autreArtisanUser = em.persistAndFlush(User.builder()
                .firstname("Artisan").lastname("Deux").phone("699000003").email("artisan2@test.com")
                .password("hash").userRole(UserRole.ROLE_ARTISAN).build());

        artisan = em.persistAndFlush(Artisan.builder()
                .bio("Plombier expérimenté").certified(true).user(artisanUser).town(douala).profession(plomberie).build());

        autreArtisan = em.persistAndFlush(Artisan.builder()
                .bio("Autre plombier").certified(false).user(autreArtisanUser).town(douala).profession(plomberie).build());

        // 3 demandes complétées pour `artisan`, 1 en cours (ne doit pas compter),
        // 1 complétée pour `autreArtisan` (ne doit pas compter dans le total de `artisan`)
        persistRequest(client, artisan, plomberie, douala, RequestStatus.COMPLETED);
        persistRequest(client, artisan, plomberie, douala, RequestStatus.COMPLETED);
        persistRequest(client, artisan, plomberie, douala, RequestStatus.COMPLETED);
        persistRequest(client, artisan, plomberie, douala, RequestStatus.IN_PROGRESS);
        persistRequest(client, autreArtisan, plomberie, douala, RequestStatus.COMPLETED);
    }

    private void persistRequest(User client, Artisan artisan, Profession profession, Town town, RequestStatus status) {
        em.persistAndFlush(Request.builder()
                .titre("Fuite d'eau")
                .description("Une fuite sous l'évier de la cuisine")
                .district("Akwa")
                .status(status)
                .budgetOuvert(true)
                .urgence(UrgenceLevel.STANDARD)
                .user(client)
                .artisan(artisan)
                .profession(profession)
                .town(town)
                .build());
    }

    @Test
    void countCompletedByArtisan_should_only_count_completed_requests_for_the_given_artisan() {
        long count = requestRepository.countCompletedByArtisan(artisan.getId());
        assertThat(count).isEqualTo(3);
    }

    @Test
    void countCompletedByArtisan_should_not_mix_up_different_artisans() {
        long count = requestRepository.countCompletedByArtisan(autreArtisan.getId());
        assertThat(count).isEqualTo(1);
    }

    @Test
    void countCompletedByArtisan_should_return_zero_for_an_artisan_with_no_completed_request() {
        long count = requestRepository.countCompletedByArtisan(999999);
        assertThat(count).isZero();
    }

    @Test
    void findByArtisan_should_return_all_requests_regardless_of_status() {
        var page = requestRepository.findByArtisan(artisan.getId(), PageRequest.of(0, 10));
        assertThat(page.getTotalElements()).isEqualTo(4); // 3 COMPLETED + 1 IN_PROGRESS
    }
}
