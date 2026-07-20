package com.galand.prestavice.signalement;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SignalementService {

    private final SignalementRepository signalementRepository;
    private final SignalementMapper signalementMapper;

    public SignalementDTO create(CreateSignalementDTO dto) {
        if (dto.getReportedArtisanId() == null && dto.getReportedUserId() == null) {
            throw new IllegalArgumentException("Veuillez préciser qui vous signalez");
        }
        if (dto.getReportedArtisanId() != null && dto.getReportedUserId() != null) {
            throw new IllegalArgumentException("Un signalement ne peut viser qu'une seule personne");
        }

        Signalement saved = signalementRepository.save(signalementMapper.toEntity(dto));
        log.info("Signalement {} créé (motif {})", saved.getId(), saved.getMotif());
        return signalementMapper.toDTO(saved);
    }

    public List<SignalementDTO> findAll() {
        return signalementMapper.toDTOList(signalementRepository.findAllOrdered());
    }

    public List<SignalementDTO> findByReportedArtisan(Integer artisanId) {
        return signalementMapper.toDTOList(signalementRepository.findByReportedArtisan(artisanId));
    }

    public List<SignalementDTO> findByReportedUser(Integer userId) {
        return signalementMapper.toDTOList(signalementRepository.findByReportedUser(userId));
    }

    /**
     * Traitement admin (RG-5.3) : 3 signalements validés -> suspension 30 jours,
     * 5+ -> ban permanent. Le workflow d'action reste manuel au niveau MVP ;
     * ce endpoint marque juste le signalement comme traité.
     */
    public SignalementDTO updateStatus(Integer id, SignalementStatus status) {
        Signalement s = signalementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement introuvable avec l'id : " + id));
        s.setStatus(status);
        Signalement saved = signalementRepository.save(s);
        log.info("Signalement {} -> {}", id, status);
        return signalementMapper.toDTO(saved);
    }
}
