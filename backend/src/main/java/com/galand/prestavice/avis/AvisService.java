package com.galand.prestavice.avis;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.galand.prestavice.notification.NotificationService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AvisService {

    private final AvisRepository avisRepository;
    private final AvisMapper avisMapper;
    private final NotificationService notificationService;

    public AvisDTO create(CreateAvisDTO dto) {
        if (avisRepository.existsByRequestId(dto.getRequestId())) {
            throw new IllegalArgumentException("Cette demande a déjà été évaluée");
        }
        Avis avis = avisMapper.toEntity(dto);
        Avis saved = avisRepository.save(avis);
        notificationService.notify(
                saved.getArtisan().getUser(),
                "Nouvelle évaluation reçue",
                saved.getUser().getFirstname() + " vous a laissé une note de " + Math.round(saved.getAverageNote() * 10) / 10.0 + "/5",
                "star"
        );
        log.info("Avis créé pour l'artisan id: {}", saved.getArtisan().getId());
        return avisMapper.toDTO(saved);
    }

    public AvisDTO update(Integer id, UpdateAvisDTO dto) {
        Avis avis = avisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Avis introuvable avec l'id : " + id));

        if (dto.getMessage() != null) avis.setMessage(dto.getMessage());
        if (dto.getQualityNote() != null) avis.setQualityNote(dto.getQualityNote());
        if (dto.getSpeedNote() != null) avis.setSpeedNote(dto.getSpeedNote());
        if (dto.getCommunicationNote() != null) avis.setCommunicationNote(dto.getCommunicationNote());
        if (dto.getHonestyNote() != null) avis.setHonestyNote(dto.getHonestyNote());
        if (dto.getCleanlinessNote() != null) avis.setCleanlinessNote(dto.getCleanlinessNote());

        return avisMapper.toDTO(avisRepository.save(avis));
    }

    public List<AvisDTO> findByArtisan(Integer artisanId) {
        return avisMapper.toDTOList(avisRepository.findByArtisan(artisanId));
    }

    public List<AvisDTO> findByUser(Integer userId) {
        return avisMapper.toDTOList(avisRepository.findByUser(userId));
    }

    /**
     * L'artisan répond à un avis reçu (typiquement < 3⭐, cf. §2.9) pour donner
     * son point de vue. La réponse n'est visible publiquement qu'après validation
     * admin (reponseValidee), pour éviter les dérives envers le client.
     */
    public AvisDTO repondre(Integer avisId, String reponse) {
        Avis avis = avisRepository.findById(avisId)
                .orElseThrow(() -> new RuntimeException("Avis introuvable avec l'id : " + avisId));
        avis.setReponseArtisan(reponse);
        avis.setReponseValidee(false);
        Avis saved = avisRepository.save(avis);
        log.info("Réponse artisan ajoutée à l'avis {} (en attente de validation admin)", avisId);
        return avisMapper.toDTO(saved);
    }

    public AvisDTO validerReponse(Integer avisId, boolean validee) {
        Avis avis = avisRepository.findById(avisId)
                .orElseThrow(() -> new RuntimeException("Avis introuvable avec l'id : " + avisId));
        avis.setReponseValidee(validee);
        Avis saved = avisRepository.save(avis);
        return avisMapper.toDTO(saved);
    }

    public AvisDTO findById(Integer id) {
        Avis avis = avisRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Avis introuvable avec l'id : " + id));
        return avisMapper.toDTO(avis);
    }

    public void delete(Integer id) {
        if (!avisRepository.existsById(id)) {
            throw new RuntimeException("Avis introuvable avec l'id : " + id);
        }
        avisRepository.deleteById(id);
    }

    /**
     * Calcule le Trust Score Transparent d'un artisan (moyenne par critère).
     * Utilisé par ArtisanMapper pour peupler ArtisanDTO.trust.
     */
    public TrustDTO computeTrust(Integer artisanId) {
        List<Avis> avisList = avisRepository.findByArtisan(artisanId);
        if (avisList.isEmpty()) {
            return TrustDTO.builder().quality(0).speed(0).comm(0).honesty(0).clean(0).total(0).reviewCount(0).build();
        }
        int n = avisList.size();
        double quality = avisList.stream().mapToInt(Avis::getQualityNote).average().orElse(0);
        double speed = avisList.stream().mapToInt(Avis::getSpeedNote).average().orElse(0);
        double comm = avisList.stream().mapToInt(Avis::getCommunicationNote).average().orElse(0);
        double honesty = avisList.stream().mapToInt(Avis::getHonestyNote).average().orElse(0);
        double clean = avisList.stream().mapToInt(Avis::getCleanlinessNote).average().orElse(0);
        double total = (quality + speed + comm + honesty + clean) / 5.0;

        return TrustDTO.builder()
                .quality(round2(quality)).speed(round2(speed)).comm(round2(comm))
                .honesty(round2(honesty)).clean(round2(clean)).total(round2(total))
                .reviewCount(n)
                .build();
    }

    private double round2(double v) {
        return Math.round(v * 100) / 100.0;
    }
}
