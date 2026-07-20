package com.galand.prestavice.request;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RequestService {

    // Frais d'urgence fixe ajouté au budget, partagé artisan/EasyJob (cf. §4.3)
    private static final double URGENCE_FRAIS_FCFA = 1000;

    private final RequestRepository requestRepository;
    private final RequestMapper requestMapper;
    private final ArtisanRepository artisanRepository;
    private final NotificationService notificationService;

    public RequestDTO create(CreateRequestDTO dto) {
        if (dto.getUrgence() == UrgenceLevel.URGENT) {
            validateUrgence(dto);
        }

        Request request = requestMapper.toEntity(dto);
        if (request.getUrgence() == UrgenceLevel.URGENT) {
            request.setUrgenceFrais(URGENCE_FRAIS_FCFA);
        }

        Request saved = requestRepository.save(request);
        log.info("Request created successfully with id: {}", saved.getId());

        if (saved.getUrgence() == UrgenceLevel.URGENT) {
            matchingProactif(saved);
        }

        return requestMapper.toDTO(saved);
    }

    /**
     * Règles anti-abus urgence (cf. easyjob-fonctionnalites-completes.md §4.3) :
     * justification obligatoire (20-200 caractères) + limite 1/semaine et 3/mois par client.
     * Le flagging après-coup ("pas vraiment urgent") est géré côté artisan (cf. flagsNonUrgent).
     */
    private void validateUrgence(CreateRequestDTO dto) {
        String justification = dto.getUrgenceJustification();
        if (justification == null || justification.trim().length() < 20) {
            throw new IllegalArgumentException("Une justification d'au moins 20 caractères est requise pour une demande URGENT");
        }

        LocalDateTime now = LocalDateTime.now();
        long lastWeek = requestRepository.countUrgentByUserSince(dto.getUserId(), now.minusDays(7));
        if (lastWeek >= 1) {
            throw new IllegalArgumentException("Limite atteinte : 1 demande URGENT maximum par semaine");
        }
        long lastMonth = requestRepository.countUrgentByUserSince(dto.getUserId(), now.minusDays(30));
        if (lastMonth >= 3) {
            throw new IllegalArgumentException("Limite atteinte : 3 demandes URGENT maximum par mois. Réessayez plus tard.");
        }
    }

    /**
     * Dès la publication d'une urgence, notifie directement les meilleurs artisans
     * certifiés, notés 4.6+, disponibles "urgence 24/7" de la même profession/ville
     * (cf. §4.4 "Matching proactif"). Version simplifiée MVP : notification in-app,
     * pas encore de fenêtre de réponse avec élargissement de rayon automatique.
     */
    private void matchingProactif(Request request) {
        if (request.getProfession() == null || request.getTown() == null) return;

        List<Artisan> candidats = artisanRepository.findByTownAndProfessionUrgent247(
                request.getTown().getId(), request.getProfession().getId());

        candidats.stream()
                .filter(Artisan::isCertified)
                .sorted(Comparator.comparing(Artisan::getId).reversed())
                .limit(5)
                .forEach(artisan -> notificationService.notify(
                        artisan.getUser(),
                        "Demande URGENT près de vous",
                        "\"" + request.getTitre() + "\" (" + request.getProfession().getName() + ", " + request.getTown().getName() + ") — répondez vite",
                        "alert"
                ));
    }

    public RequestDTO update(Integer id, UpdateRequestDTO dto) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + id));

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Seules les demandes en attente peuvent être modifiées");
        }

        if (dto.getTitre() != null)                 request.setTitre(dto.getTitre());
        if (dto.getDistrict() != null)               request.setDistrict(dto.getDistrict());
        if (dto.getExactAddress() != null)           request.setExactAddress(dto.getExactAddress());
        if (dto.getDescription() != null)            request.setDescription(dto.getDescription());
        if (dto.getPhotos() != null)                 request.setPhotos(dto.getPhotos());
        if (dto.getBudgetOuvert() != null)           request.setBudgetOuvert(dto.getBudgetOuvert());
        if (dto.getBudgetMin() != null)              request.setBudgetMin(dto.getBudgetMin());
        if (dto.getBudgetMax() != null)              request.setBudgetMax(dto.getBudgetMax());
        if (dto.getFirstPreferredDate() != null)     request.setFirstPreferredDate(dto.getFirstPreferredDate());
        if (dto.getSecondPreferredDate() != null)    request.setSecondPreferredDate(dto.getSecondPreferredDate());
        if (dto.getUrgence() != null)                request.setUrgence(dto.getUrgence());
        if (dto.getCertifiedOnly() != null)          request.setCertifiedOnly(dto.getCertifiedOnly());

        Request updated = requestRepository.save(request);
        log.info("Request updated successfully with id: {}", updated.getId());
        return requestMapper.toDTO(updated);
    }

    public RequestDTO updateStatus(Integer id, RequestStatus status) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + id));

        request.setStatus(status);
        Request updated = requestRepository.save(request);
        log.info("Request status updated successfully with id: {} to {}", updated.getId(), status);
        return requestMapper.toDTO(updated);
    }

    /**
     * Un artisan accepte une demande : mise en relation. Le paiement et le
     * rendez-vous s'arrangent ensuite directement entre client et artisan
     * (WhatsApp) — EasyJob ne gère aucune transaction.
     */
    public RequestDTO assignArtisan(Integer requestId, Integer artisanId) {
        Request request = requestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + requestId));

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Cette demande n'est plus disponible");
        }

        Artisan artisan = artisanRepository.findById(artisanId)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + artisanId));

        request.setArtisan(artisan);
        request.setStatus(RequestStatus.ACCEPTED);
        Request updated = requestRepository.save(request);
        notificationService.notify(
                request.getUser(),
                artisan.getUser().getFirstname() + " " + artisan.getUser().getLastname() + " a accepté votre demande",
                "Vous pouvez le/la contacter sur WhatsApp",
                "whatsapp"
        );
        log.info("Request {} assigned to artisan {}", requestId, artisanId);
        return requestMapper.toDTO(updated);
    }

    public Page<RequestDTO> findAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findAllActive(pageable).map(requestMapper::toDTO);
    }

    public RequestDTO findById(Integer id) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + id));
        return requestMapper.toDTO(request);
    }

    public Page<RequestDTO> findActiveByProfession(Integer professionId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findActiveByProfession(professionId, pageable).map(requestMapper::toDTO);
    }

    public Page<RequestDTO> findActiveByTown(Integer townId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findActiveByTown(townId, pageable).map(requestMapper::toDTO);
    }

    public Page<RequestDTO> findActiveByDistrict(String district, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findActiveByDistrict(district, pageable).map(requestMapper::toDTO);
    }

    public Page<RequestDTO> findByUser(Integer userId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findByUser(userId, pageable).map(requestMapper::toDTO);
    }

    public Page<RequestDTO> findByArtisan(Integer artisanId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return requestRepository.findByArtisan(artisanId, pageable).map(requestMapper::toDTO);
    }

    /**
     * Un artisan intervenu peut signaler qu'une demande marquée URGENT ne l'était pas
     * réellement (cf. §4.3). Purement informatif au niveau MVP — l'action de suspension
     * du client (30 jours après 3 signalements confirmés) reste une décision admin manuelle.
     */
    public RequestDTO flagNonUrgent(Integer id) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + id));
        if (request.getUrgence() != UrgenceLevel.URGENT) {
            throw new IllegalArgumentException("Cette demande n'est pas marquée URGENT");
        }
        request.setFlagsNonUrgent(request.getFlagsNonUrgent() + 1);
        Request updated = requestRepository.save(request);
        log.info("Request {} flagged 'pas urgent' ({})", id, updated.getFlagsNonUrgent());
        return requestMapper.toDTO(updated);
    }

    public void cancel(Integer id) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + id));
        request.setStatus(RequestStatus.CANCELLED);
        requestRepository.save(request);
    }
}
