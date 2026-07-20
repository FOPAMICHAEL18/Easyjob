package com.galand.prestavice.request;

import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.notification.NotificationService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

/**
 * Tests unitaires purs sur les règles anti-abus des demandes URGENT
 * (cf. EasyJob-Fonctionnalites-Completes.md §4.3) : justification obligatoire
 * et limites 1/semaine, 3/mois par client.
 */
@ExtendWith(MockitoExtension.class)
class RequestServiceTest {

    @Mock private RequestRepository requestRepository;
    @Mock private RequestMapper requestMapper;
    @Mock private ArtisanRepository artisanRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks
    private RequestService requestService;

    private CreateRequestDTO urgentDto(String justification) {
        CreateRequestDTO dto = new CreateRequestDTO();
        dto.setUserId(1);
        dto.setProfessionId(1);
        dto.setTownId(1);
        dto.setDescription("Une fuite d'eau importante sous l'évier");
        dto.setPhotos(java.util.List.of("photo-1"));
        dto.setUrgence(UrgenceLevel.URGENT);
        dto.setUrgenceJustification(justification);
        return dto;
    }

    @Test
    void create_should_reject_urgent_request_without_sufficient_justification() {
        CreateRequestDTO dto = urgentDto("trop court");

        assertThatThrownBy(() -> requestService.create(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("justification");
    }

    @Test
    void create_should_reject_urgent_request_beyond_weekly_limit() {
        CreateRequestDTO dto = urgentDto("Fuite d'eau active qui inonde toute la cuisine actuellement");
        when(requestRepository.countUrgentByUserSince(any(), any())).thenReturn(1L);

        assertThatThrownBy(() -> requestService.create(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("semaine");
    }

    @Test
    void create_should_reject_urgent_request_beyond_monthly_limit() {
        CreateRequestDTO dto = urgentDto("Fuite d'eau active qui inonde toute la cuisine actuellement");
        when(requestRepository.countUrgentByUserSince(any(), any())).thenReturn(0L, 3L);

        assertThatThrownBy(() -> requestService.create(dto))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("mois");
    }
}
