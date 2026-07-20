package com.galand.prestavice.candidature;

import com.galand.prestavice.notification.NotificationService;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.request.RequestRepository;
import com.galand.prestavice.request.RequestStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class CandidatureService {

    private final CandidatureRepository candidatureRepository;
    private final CandidatureMapper candidatureMapper;
    private final RequestRepository requestRepository;
    private final NotificationService notificationService;

    /**
     * Un artisan postule à une demande. Ne modifie PAS la demande — elle
     * reste PENDING tant que le client n'a rien choisi. C'est le client qui
     * décide, jamais le premier artisan arrivé (cf. discussion produit :
     * modèle "proposal" façon Upwork, pas "premier arrivé, premier servi").
     */
    public CandidatureDTO postuler(CreateCandidatureDTO dto) {
        Request request = requestRepository.findById(dto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + dto.getRequestId()));

        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Cette demande n'accepte plus de candidatures");
        }

        if (candidatureRepository.existsByRequestIdAndArtisanId(dto.getRequestId(), dto.getArtisanId())) {
            throw new IllegalArgumentException("Vous avez déjà postulé à cette demande");
        }

        Candidature candidature = candidatureMapper.toEntity(dto);
        Candidature saved = candidatureRepository.save(candidature);

        notificationService.notify(
                request.getUser(),
                "Nouvelle candidature reçue",
                "Un artisan a postulé à votre demande \"" + request.getTitre() + "\"",
                "checkCircle"
        );

        log.info("Candidature créée : artisan {} -> request {}", dto.getArtisanId(), dto.getRequestId());
        return candidatureMapper.toDTO(saved);
    }

    /**
     * Le CLIENT refuse explicitement une candidature (sans forcément en choisir une
     * autre tout de suite) — cf. §1.6 "Refuser le devis". N'affecte pas la demande
     * ni les autres candidatures.
     */
    public CandidatureDTO refuser(Integer candidatureId) {
        Candidature candidature = candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new RuntimeException("Candidature introuvable avec l'id : " + candidatureId));

        if (candidature.getStatus() != CandidatureStatus.PENDING) {
            throw new IllegalArgumentException("Cette candidature a déjà été traitée");
        }

        candidature.setStatus(CandidatureStatus.REJECTED);
        Candidature saved = candidatureRepository.save(candidature);
        log.info("Candidature {} refusée par le client", candidatureId);
        return candidatureMapper.toDTO(saved);
    }

    public List<CandidatureDTO> findByRequest(Integer requestId) {
        return candidatureMapper.toDTOList(candidatureRepository.findByRequest(requestId));
    }

    public Page<CandidatureDTO> findByArtisan(Integer artisanId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return candidatureRepository.findByArtisan(artisanId, pageable).map(candidatureMapper::toDTO);
    }

    /**
     * Le CLIENT choisit une candidature parmi celles reçues. Assigne
     * l'artisan à la demande, marque cette candidature ACCEPTED et toutes
     * les autres REJECTED — un seul artisan peut être retenu par demande.
     */
    public CandidatureDTO choisir(Integer candidatureId) {
        Candidature chosen = candidatureRepository.findById(candidatureId)
                .orElseThrow(() -> new RuntimeException("Candidature introuvable avec l'id : " + candidatureId));

        Request request = chosen.getRequest();
        if (request.getStatus() != RequestStatus.PENDING) {
            throw new IllegalArgumentException("Cette demande a déjà été attribuée ou n'est plus active");
        }

        List<Candidature> all = candidatureRepository.findByRequest(request.getId());
        for (Candidature c : all) {
            if (c.getId().equals(chosen.getId())) {
                c.setStatus(CandidatureStatus.ACCEPTED);
            } else {
                c.setStatus(CandidatureStatus.REJECTED);
            }
            candidatureRepository.save(c);
        }

        request.setArtisan(chosen.getArtisan());
        request.setStatus(RequestStatus.ACCEPTED);
        requestRepository.save(request);

        notificationService.notify(
                chosen.getArtisan().getUser(),
                "Vous avez été choisi !",
                "Le client a retenu votre candidature pour \"" + request.getTitre() + "\" — contactez-le sur WhatsApp",
                "whatsapp"
        );

        log.info("Candidature {} choisie pour la demande {}", candidatureId, request.getId());
        return candidatureMapper.toDTO(candidatureRepository.findById(candidatureId).orElseThrow());
    }
}
