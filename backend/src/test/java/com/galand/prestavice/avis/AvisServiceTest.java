package com.galand.prestavice.avis;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.notification.NotificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.when;

/**
 * Tests unitaires purs (aucune base de données, aucun contexte Spring) :
 * on isole AvisService en mockant ses dépendances avec Mockito.
 * Cible : le calcul du Trust Score transparent, cœur métier différenciant
 * du produit (cf. easyjob-philosophy-senior.md §4.1).
 */
@ExtendWith(MockitoExtension.class)
class AvisServiceTest {

    @Mock
    private AvisRepository avisRepository;

    @Mock
    private AvisMapper avisMapper;

    @Mock
    private NotificationService notificationService;

    @InjectMocks
    private AvisService avisService;

    private Avis avisFull(int quality, int speed, int comm, int honesty, int clean) {
        return Avis.builder()
                .qualityNote(quality)
                .speedNote(speed)
                .communicationNote(comm)
                .honestyNote(honesty)
                .cleanlinessNote(clean)
                .artisan(new Artisan())
                .build();
    }

    @Test
    void computeTrust_should_return_zeroed_score_when_no_reviews() {
        when(avisRepository.findByArtisan(anyInt())).thenReturn(List.of());

        TrustDTO trust = avisService.computeTrust(42);

        assertThat(trust.getReviewCount()).isZero();
        assertThat(trust.getTotal()).isZero();
        assertThat(trust.getQuality()).isZero();
    }

    @Test
    void computeTrust_should_average_each_criterion_independently() {
        // Deux avis : (5,5,5,5,5) et (3,3,3,3,3) -> moyenne attendue = 4 partout
        when(avisRepository.findByArtisan(anyInt())).thenReturn(List.of(
                avisFull(5, 5, 5, 5, 5),
                avisFull(3, 3, 3, 3, 3)
        ));

        TrustDTO trust = avisService.computeTrust(1);

        assertThat(trust.getReviewCount()).isEqualTo(2);
        assertThat(trust.getQuality()).isEqualTo(4.0);
        assertThat(trust.getSpeed()).isEqualTo(4.0);
        assertThat(trust.getComm()).isEqualTo(4.0);
        assertThat(trust.getHonesty()).isEqualTo(4.0);
        assertThat(trust.getClean()).isEqualTo(4.0);
        assertThat(trust.getTotal()).isEqualTo(4.0);
    }

    @Test
    void computeTrust_should_reflect_a_weak_criterion_even_with_good_others() {
        // Un artisan rapide et honnête mais malpropre : le Trust Score transparent
        // doit montrer ce détail (contrairement à une moyenne globale opaque).
        when(avisRepository.findByArtisan(anyInt())).thenReturn(List.of(
                avisFull(5, 5, 5, 5, 1)
        ));

        TrustDTO trust = avisService.computeTrust(7);

        assertThat(trust.getClean()).isEqualTo(1.0);
        assertThat(trust.getQuality()).isEqualTo(5.0);
        assertThat(trust.getTotal()).isEqualTo(4.2); // (5+5+5+5+1)/5
    }

    @Test
    void create_should_reject_a_second_review_on_the_same_request() {
        CreateAvisDTO dto = new CreateAvisDTO();
        dto.setRequestId(10);

        when(avisRepository.existsByRequestId(10)).thenReturn(true);

        assertThatThrownBy_alreadyReviewed(dto);
    }

    @Test
    void repondre_should_store_the_artisan_reply_as_not_yet_validated() {
        Avis avis = avisFull(2, 2, 3, 3, 2);
        avis.setId(5);
        when(avisRepository.findById(5)).thenReturn(java.util.Optional.of(avis));
        when(avisRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(avisMapper.toDTO(any())).thenAnswer(inv -> AvisDTO.builder()
                .id(((Avis) inv.getArgument(0)).getId())
                .reponseArtisan(((Avis) inv.getArgument(0)).getReponseArtisan())
                .reponseValidee(((Avis) inv.getArgument(0)).isReponseValidee())
                .build());

        AvisDTO result = avisService.repondre(5, "Le client n'était pas présent au rendez-vous");

        assertThat(result.getReponseArtisan()).isEqualTo("Le client n'était pas présent au rendez-vous");
        assertThat(result.isReponseValidee()).isFalse();
    }

    @Test
    void validerReponse_should_flip_the_validation_flag() {
        Avis avis = avisFull(2, 2, 3, 3, 2);
        avis.setId(5);
        avis.setReponseArtisan("Ma réponse");
        when(avisRepository.findById(5)).thenReturn(java.util.Optional.of(avis));
        when(avisRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(avisMapper.toDTO(any())).thenAnswer(inv -> AvisDTO.builder()
                .reponseValidee(((Avis) inv.getArgument(0)).isReponseValidee())
                .build());

        AvisDTO result = avisService.validerReponse(5, true);

        assertThat(result.isReponseValidee()).isTrue();
    }

    private void assertThatThrownBy_alreadyReviewed(CreateAvisDTO dto) {
        try {
            avisService.create(dto);
            org.junit.jupiter.api.Assertions.fail("Une IllegalArgumentException était attendue");
        } catch (IllegalArgumentException e) {
            assertThat(e.getMessage()).contains("déjà été évaluée");
        }
    }
}
