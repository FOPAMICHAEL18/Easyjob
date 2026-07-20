package com.galand.prestavice.candidature;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.notification.NotificationService;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.request.RequestRepository;
import com.galand.prestavice.request.RequestStatus;
import com.galand.prestavice.user.User;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Tests unitaires purs (Mockito, aucune base de données) sur la règle
 * métier centrale du système de candidature : le CLIENT choisit, jamais
 * le premier artisan arrivé. Quand une candidature est choisie, toutes
 * les autres doivent être automatiquement rejetées.
 */
@ExtendWith(MockitoExtension.class)
class CandidatureServiceTest {

    @Mock private CandidatureRepository candidatureRepository;
    @Mock private CandidatureMapper candidatureMapper;
    @Mock private RequestRepository requestRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private CandidatureService candidatureService;

    private Request pendingRequest(Integer id) {
        Request r = new Request();
        r.setId(id);
        r.setTitre("Fuite d'eau urgente");
        r.setStatus(RequestStatus.PENDING);
        r.setUser(new User());
        return r;
    }

    private Candidature candidature(Integer id, Request request, Integer artisanId) {
        Artisan artisan = new Artisan();
        artisan.setId(artisanId);
        artisan.setUser(new User());
        return Candidature.builder()
                .id(id)
                .request(request)
                .artisan(artisan)
                .status(CandidatureStatus.PENDING)
                .message("Je suis disponible")
                .build();
    }

    @Test
    void postuler_should_reject_if_request_is_not_pending() {
        Request request = pendingRequest(1);
        request.setStatus(RequestStatus.ACCEPTED); // déjà attribuée
        when(requestRepository.findById(1)).thenReturn(java.util.Optional.of(request));

        CreateCandidatureDTO dto = new CreateCandidatureDTO();
        dto.setRequestId(1);
        dto.setArtisanId(5);
        dto.setMessage("Je suis disponible");

        assertThatThrownBy(() -> candidatureService.postuler(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("n'accepte plus");
    }

    @Test
    void postuler_should_reject_a_duplicate_application() {
        Request request = pendingRequest(1);
        when(requestRepository.findById(1)).thenReturn(java.util.Optional.of(request));
        when(candidatureRepository.existsByRequestIdAndArtisanId(1, 5)).thenReturn(true);

        CreateCandidatureDTO dto = new CreateCandidatureDTO();
        dto.setRequestId(1);
        dto.setArtisanId(5);
        dto.setMessage("Je suis disponible");

        assertThatThrownBy(() -> candidatureService.postuler(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("déjà postulé");
    }

    @Test
    void choisir_should_accept_the_chosen_candidature_and_reject_all_others() {
        Request request = pendingRequest(10);
        Candidature chosen = candidature(100, request, 1);
        Candidature other1 = candidature(101, request, 2);
        Candidature other2 = candidature(102, request, 3);

        when(candidatureRepository.findById(100)).thenReturn(java.util.Optional.of(chosen));
        when(candidatureRepository.findByRequest(10)).thenReturn(List.of(chosen, other1, other2));
        when(candidatureMapper.toDTO(any())).thenReturn(CandidatureDTO.builder().id(100).status("ACCEPTED").build());

        candidatureService.choisir(100);

        ArgumentCaptor<Candidature> savedCaptor = ArgumentCaptor.forClass(Candidature.class);
        verify(candidatureRepository, times(3)).save(savedCaptor.capture());

        List<Candidature> saved = savedCaptor.getAllValues();
        assertThat(saved).filteredOn(c -> c.getId().equals(100)).extracting(Candidature::getStatus)
                .containsExactly(CandidatureStatus.ACCEPTED);
        assertThat(saved).filteredOn(c -> c.getId().equals(101)).extracting(Candidature::getStatus)
                .containsExactly(CandidatureStatus.REJECTED);
        assertThat(saved).filteredOn(c -> c.getId().equals(102)).extracting(Candidature::getStatus)
                .containsExactly(CandidatureStatus.REJECTED);
    }

    @Test
    void choisir_should_assign_the_artisan_and_update_request_status() {
        Request request = pendingRequest(10);
        Candidature chosen = candidature(100, request, 7);

        when(candidatureRepository.findById(100)).thenReturn(java.util.Optional.of(chosen));
        when(candidatureRepository.findByRequest(10)).thenReturn(List.of(chosen));
        when(candidatureMapper.toDTO(any())).thenReturn(CandidatureDTO.builder().id(100).status("ACCEPTED").build());

        candidatureService.choisir(100);

        ArgumentCaptor<Request> requestCaptor = ArgumentCaptor.forClass(Request.class);
        verify(requestRepository).save(requestCaptor.capture());

        Request updated = requestCaptor.getValue();
        assertThat(updated.getStatus()).isEqualTo(RequestStatus.ACCEPTED);
        assertThat(updated.getArtisan().getId()).isEqualTo(7);
    }

    @Test
    void choisir_should_reject_if_request_is_no_longer_pending() {
        Request request = pendingRequest(10);
        request.setStatus(RequestStatus.CANCELLED);
        Candidature chosen = candidature(100, request, 1);

        when(candidatureRepository.findById(100)).thenReturn(java.util.Optional.of(chosen));

        assertThatThrownBy(() -> candidatureService.choisir(100))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("n'est plus active");
    }

    @Test
    void refuser_should_reject_a_pending_candidature_without_touching_others() {
        Request request = pendingRequest(10);
        Candidature candidature = candidature(100, request, 1);

        when(candidatureRepository.findById(100)).thenReturn(java.util.Optional.of(candidature));
        when(candidatureMapper.toDTO(any())).thenReturn(CandidatureDTO.builder().id(100).status("REJECTED").build());

        candidatureService.refuser(100);

        ArgumentCaptor<Candidature> savedCaptor = ArgumentCaptor.forClass(Candidature.class);
        verify(candidatureRepository, times(1)).save(savedCaptor.capture());
        assertThat(savedCaptor.getValue().getStatus()).isEqualTo(CandidatureStatus.REJECTED);
    }

    @Test
    void refuser_should_reject_a_candidature_already_processed() {
        Request request = pendingRequest(10);
        Candidature candidature = candidature(100, request, 1);
        candidature.setStatus(CandidatureStatus.ACCEPTED);

        when(candidatureRepository.findById(100)).thenReturn(java.util.Optional.of(candidature));

        assertThatThrownBy(() -> candidatureService.refuser(100))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("déjà été traitée");
    }
}
