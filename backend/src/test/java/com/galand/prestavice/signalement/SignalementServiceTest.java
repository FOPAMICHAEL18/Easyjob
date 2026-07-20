package com.galand.prestavice.signalement;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Tests unitaires purs sur les règles de validation des signalements
 * (cf. EasyJob-Fonctionnalites-Completes.md §1.11, §2.9) : un signalement
 * doit viser exactement une cible (artisan OU client, jamais les deux,
 * jamais aucune).
 */
@ExtendWith(MockitoExtension.class)
class SignalementServiceTest {

    @Mock private SignalementRepository signalementRepository;
    @Mock private SignalementMapper signalementMapper;

    @InjectMocks
    private SignalementService signalementService;

    private CreateSignalementDTO dto() {
        CreateSignalementDTO dto = new CreateSignalementDTO();
        dto.setReporterId(1);
        dto.setMotif(MotifSignalement.ARNAQUE);
        dto.setDescription("L'artisan a demandé un acompte puis a disparu");
        return dto;
    }

    @Test
    void create_should_reject_when_no_target_is_specified() {
        CreateSignalementDTO dto = dto();

        assertThatThrownBy(() -> signalementService.create(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("qui vous signalez");
    }

    @Test
    void create_should_reject_when_both_targets_are_specified() {
        CreateSignalementDTO dto = dto();
        dto.setReportedArtisanId(5);
        dto.setReportedUserId(9);

        assertThatThrownBy(() -> signalementService.create(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("une seule personne");
    }

    @Test
    void create_should_succeed_when_exactly_one_target_is_specified() {
        CreateSignalementDTO dto = dto();
        dto.setReportedArtisanId(5);

        Signalement saved = Signalement.builder().id(1).motif(MotifSignalement.ARNAQUE).build();
        when(signalementMapper.toEntity(dto)).thenReturn(saved);
        when(signalementRepository.save(saved)).thenReturn(saved);
        when(signalementMapper.toDTO(saved)).thenReturn(SignalementDTO.builder().id(1).build());

        SignalementDTO result = signalementService.create(dto);

        assertThat(result.getId()).isEqualTo(1);
    }

    @Test
    void updateStatus_should_persist_the_new_status() {
        Signalement s = Signalement.builder().id(1).status(SignalementStatus.PENDING).build();
        when(signalementRepository.findById(1)).thenReturn(java.util.Optional.of(s));
        when(signalementRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(signalementMapper.toDTO(any())).thenAnswer(inv ->
                SignalementDTO.builder().status(((Signalement) inv.getArgument(0)).getStatus().name()).build());

        SignalementDTO result = signalementService.updateStatus(1, SignalementStatus.ACTION_TAKEN);

        assertThat(result.getStatus()).isEqualTo("ACTION_TAKEN");
    }
}
