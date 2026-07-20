package com.galand.prestavice.signalement;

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

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Test d'intégration : vérifie contre une vraie base H2 que les requêtes
 * JPQL personnalisées de SignalementRepository isolent correctement les
 * signalements par artisan visé et ne comptent que les signalements
 * ACTION_TAKEN (cf. easyjob-regles-gestion.md RG-5.3 — seuil de suspension).
 */
@DataJpaTest
class SignalementRepositoryTest {

    @Autowired
    private TestEntityManager em;

    @Autowired
    private SignalementRepository signalementRepository;

    private Artisan artisan;
    private Artisan autreArtisan;
    private User client;

    @BeforeEach
    void setUp() {
        Town douala = em.persistAndFlush(Town.builder().name("Douala").build());
        Profession plomberie = em.persistAndFlush(
                Profession.builder().name("Plomberie").slug("plomberie").icon("wrench").priceRange("5K-20K").build());

        client = em.persistAndFlush(User.builder()
                .firstname("Client").lastname("Un").phone("699000001").email("client1@test.com")
                .password("hash").userRole(UserRole.ROLE_USER).build());

        User artisanUser = em.persistAndFlush(User.builder()
                .firstname("Artisan").lastname("Un").phone("699000002").email("artisan1@test.com")
                .password("hash").userRole(UserRole.ROLE_ARTISAN).build());

        User autreArtisanUser = em.persistAndFlush(User.builder()
                .firstname("Artisan").lastname("Deux").phone("699000003").email("artisan2@test.com")
                .password("hash").userRole(UserRole.ROLE_ARTISAN).build());

        artisan = em.persistAndFlush(Artisan.builder()
                .bio("Plombier").certified(true).user(artisanUser).town(douala).profession(plomberie).build());
        autreArtisan = em.persistAndFlush(Artisan.builder()
                .bio("Autre plombier").certified(false).user(autreArtisanUser).town(douala).profession(plomberie).build());

        persist(artisan, MotifSignalement.ARNAQUE, SignalementStatus.ACTION_TAKEN);
        persist(artisan, MotifSignalement.QUALITE_FAIBLE, SignalementStatus.ACTION_TAKEN);
        persist(artisan, MotifSignalement.AUTRE, SignalementStatus.PENDING); // pas encore validé, ne doit pas compter
        persist(autreArtisan, MotifSignalement.HARCELEMENT, SignalementStatus.ACTION_TAKEN); // autre artisan
    }

    private void persist(Artisan target, MotifSignalement motif, SignalementStatus status) {
        em.persistAndFlush(Signalement.builder()
                .motif(motif)
                .description("Description du problème rencontré")
                .status(status)
                .reporter(client)
                .reportedArtisan(target)
                .build());
    }

    @Test
    void findByReportedArtisan_should_only_return_signalements_for_that_artisan() {
        var results = signalementRepository.findByReportedArtisan(artisan.getId());
        assertThat(results).hasSize(3);
    }

    @Test
    void countValidatedByArtisan_should_only_count_action_taken_signalements() {
        long count = signalementRepository.countValidatedByArtisan(artisan.getId());
        assertThat(count).isEqualTo(2);
    }

    @Test
    void countValidatedByArtisan_should_not_mix_up_different_artisans() {
        long count = signalementRepository.countValidatedByArtisan(autreArtisan.getId());
        assertThat(count).isEqualTo(1);
    }
}
