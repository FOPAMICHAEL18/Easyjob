package com.galand.prestavice.artisan;

import com.galand.prestavice.geo.GeoUtils;
import com.galand.prestavice.ville.Town;
import com.galand.prestavice.ville.TownRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArtisanService {

    private final ArtisanRepository artisanRepository;
    private final ArtisanMapper artisanMapper;
    private final TownRepository townRepository;
    private final com.galand.prestavice.profession.ProfessionRepository professionRepository;

    public ArtisanDTO create(CreateArtisanDTO dto) {
        artisanRepository.findByUserId(dto.getUserId()).ifPresent(a -> {
            throw new IllegalArgumentException("Cet utilisateur a déjà un profil artisan");
        });
        Artisan artisan = artisanMapper.toEntity(dto);
        Artisan saved = artisanRepository.save(artisan);
        log.info("Artisan created successfully with id: {}", saved.getId());
        return artisanMapper.toDTO(saved);
    }

    public ArtisanDTO update(Integer id, UpdateArtisanDTO dto) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));

        if (dto.getBio() != null) artisan.setBio(dto.getBio());
        if (dto.getQuartier() != null) artisan.setQuartier(dto.getQuartier());
        if (dto.getWhatsapp() != null) artisan.setWhatsapp(dto.getWhatsapp());
        if (dto.getYears() != null) artisan.setYears(dto.getYears());
        if (dto.getCalloutFee() != null) artisan.setCalloutFee(dto.getCalloutFee());
        if (dto.getHourlyRate() != null) artisan.setHourlyRate(dto.getHourlyRate());
        if (dto.getHoraires() != null) artisan.setHoraires(dto.getHoraires());
        if (dto.getUrgent247() != null) artisan.setUrgent247(dto.getUrgent247());
        if (dto.getCoverPhoto() != null) artisan.setCoverPhoto(dto.getCoverPhoto());
        if (dto.getDiplomas() != null) artisan.setDiplomas(dto.getDiplomas());
        if (dto.getCertifications() != null) artisan.setCertifications(dto.getCertifications());
        if (dto.getBusinessPhotos() != null) artisan.setBusinessPhotos(dto.getBusinessPhotos());
        if (dto.getPortfolio() != null) artisan.setPortfolio(dto.getPortfolio());
        if (dto.getVerificationDocuments() != null) artisan.setVerificationDocuments(dto.getVerificationDocuments());
        if (dto.getIdentityDocumentType() != null) artisan.setIdentityDocumentType(dto.getIdentityDocumentType());
        if (dto.getIdentityDocumentRef() != null) artisan.setIdentityDocumentRef(dto.getIdentityDocumentRef());
        if (dto.getLatitude() != null) artisan.setLatitude(dto.getLatitude());
        if (dto.getLongitude() != null) artisan.setLongitude(dto.getLongitude());

        if (dto.getTownId() != null) {
            Town town = townRepository.findById(dto.getTownId())
                    .orElseThrow(() -> new RuntimeException("Ville introuvable avec l'id : " + dto.getTownId()));
            artisan.setTown(town);
        }

        if (dto.getProfessionId() != null) {
            var profession = professionRepository.findById(dto.getProfessionId())
                    .orElseThrow(() -> new RuntimeException("Profession introuvable avec l'id : " + dto.getProfessionId()));
            artisan.setProfession(profession);
        }

        ArtisanDTO preview = artisanMapper.toDTO(artisan);
        if (!artisan.isCertified() && preview.getCompletude() >= 90) {
            artisan.setVerificationStatus("EN_VERIFICATION_48H");
            if (artisan.getSubmittedForVerificationAt() == null) {
                artisan.setSubmittedForVerificationAt(LocalDateTime.now());
            }
        }

        Artisan updated = artisanRepository.save(artisan);
        log.info("Artisan updated successfully with id: {}", updated.getId());
        return artisanMapper.toDTO(updated);
    }

    public ArtisanDTO certify(Integer id) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));
        artisan.setCertified(true);
        artisan.setVerificationStatus("VERIFIE");
        artisan.setIdentityVerified(true);
        artisan.setPhoneVerified(true);
        artisan.setReviewedAt(LocalDateTime.now());
        return artisanMapper.toDTO(artisanRepository.save(artisan));
    }

    public ArtisanDTO review(Integer id, ReviewArtisanDTO dto) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));

        if (dto.getPhoneVerified() != null) artisan.setPhoneVerified(dto.getPhoneVerified());
        if (dto.getIdentityVerified() != null) artisan.setIdentityVerified(dto.getIdentityVerified());
        if (dto.getSelfieVerified() != null) artisan.setSelfieVerified(dto.getSelfieVerified());
        if (dto.getAddressVerified() != null) artisan.setAddressVerified(dto.getAddressVerified());
        if (dto.getQualificationVerified() != null) artisan.setQualificationVerified(dto.getQualificationVerified());
        if (dto.getReferencesVerified() != null) artisan.setReferencesVerified(dto.getReferencesVerified());
        if (dto.getRiskScore() != null) artisan.setRiskScore(Math.max(0, Math.min(100, dto.getRiskScore())));
        if (dto.getAdminReviewNote() != null) artisan.setAdminReviewNote(dto.getAdminReviewNote());

        String status = dto.getStatus() != null ? dto.getStatus() : "EN_VERIFICATION_48H";
        artisan.setVerificationStatus(status);
        artisan.setReviewedAt(LocalDateTime.now());
        artisan.setCertified("VERIFIE".equals(status) || "METIER_VERIFIE".equals(status) || "FIABLE_EASYJOB".equals(status));

        return artisanMapper.toDTO(artisanRepository.save(artisan));
    }

    public ArtisanDTO suspend(Integer id, ReviewArtisanDTO dto) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));
        int days = dto.getSuspensionDays() != null ? dto.getSuspensionDays() : 30;
        artisan.setSuspendedUntil(LocalDateTime.now().plusDays(Math.max(1, days)));
        artisan.setSuspensionReason(dto.getSuspensionReason() != null ? dto.getSuspensionReason() : "Suspension administrative");
        artisan.setVerificationStatus("SUSPENDU");
        artisan.setCertified(false);
        artisan.setReviewedAt(LocalDateTime.now());
        if (dto.getAdminReviewNote() != null) artisan.setAdminReviewNote(dto.getAdminReviewNote());
        return artisanMapper.toDTO(artisanRepository.save(artisan));
    }

    public ArtisanDTO reinstate(Integer id) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));
        artisan.setSuspendedUntil(null);
        artisan.setSuspensionReason(null);
        artisan.setVerificationStatus(artisan.isCertified() ? "VERIFIE" : "A_REVOIR");
        artisan.setReviewedAt(LocalDateTime.now());
        return artisanMapper.toDTO(artisanRepository.save(artisan));
    }

    public void delete(Integer id) {
        if (!artisanRepository.existsById(id)) {
            throw new RuntimeException("Artisan introuvable avec l'id : " + id);
        }
        artisanRepository.deleteById(id);
    }

    public Page<ArtisanDTO> findAll(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Artisan> artisans = artisanRepository.findAllPaged(pageable);
        return sortByTrust(artisans.map(artisanMapper::toDTO));
    }

    public Page<ArtisanDTO> findAllForAdmin(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return artisanRepository.findAllPaged(pageable).map(artisanMapper::toDTO);
    }

    public List<ArtisanDTO> findAllCertified() {
        return artisanMapper.toDTOList(artisanRepository.findAllCertified());
    }

    public ArtisanDTO findById(Integer id) {
        Artisan artisan = artisanRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + id));
        return artisanMapper.toDTO(artisan);
    }

    public ArtisanDTO findByUserId(Integer userId) {
        Artisan artisan = artisanRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Aucun profil artisan pour cet utilisateur"));
        return artisanMapper.toDTO(artisan);
    }

    public Page<ArtisanDTO> findByTownAndProfession(Integer townId, Integer professionId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Artisan> artisans = artisanRepository.findByTownAndProfession(townId, professionId, pageable);
        return sortByTrust(artisans.map(artisanMapper::toDTO));
    }

    public Page<ArtisanDTO> findByProfession(Integer professionId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return sortByTrust(artisanRepository.findByProfession(professionId, pageable).map(artisanMapper::toDTO));
    }

    public Page<ArtisanDTO> findByTown(Integer townId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return sortByTrust(artisanRepository.findByTown(townId, pageable).map(artisanMapper::toDTO));
    }

    public Page<ArtisanDTO> searchByFilters(Integer townId, Integer professionId, String quartier, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        String cleanQuartier = quartier != null && !quartier.isBlank() ? quartier.trim() : null;
        return sortByTrust(artisanRepository.searchByFilters(townId, professionId, cleanQuartier, pageable).map(artisanMapper::toDTO));
    }

    /**
     * Recherche géolocalisée : "un plombier à moins de 5km de moi". Ne
     * retourne que les artisans ayant renseigné un pin GPS, triés par
     * distance croissante. Filtre optionnel par profession.
     *
     * Le rayon par défaut (10km) correspond à une échelle "quartier + zones
     * limitrophes" adaptée à Douala/Yaoundé — pas une vraie limite technique,
     * juste une valeur raisonnable pour ne pas noyer le client sous des
     * résultats à 40km si aucun rayon n'est précisé.
     */
    public Page<ArtisanDTO> searchNear(double lat, double lng, Double radiusKm, Integer professionId, int page, int size) {
        double effectiveRadius = radiusKm != null ? radiusKm : 10.0;

        List<Artisan> candidates = professionId != null
                ? artisanRepository.findByProfessionWithCoordinates(professionId)
                : artisanRepository.findAllWithCoordinates();

        List<ArtisanDTO> withDistance = candidates.stream()
                .filter(this::isVisiblePublicly)
                .map(artisan -> {
                    double distance = GeoUtils.distanceKm(lat, lng, artisan.getLatitude(), artisan.getLongitude());
                    ArtisanDTO dto = artisanMapper.toDTO(artisan);
                    dto.setDistanceKm(Math.round(distance * 10) / 10.0);
                    return dto;
                })
                .filter(dto -> dto.getDistanceKm() <= effectiveRadius)
                .sorted(Comparator.comparingDouble(ArtisanDTO::getDistanceKm))
                .toList();

        int from = Math.min(page * size, withDistance.size());
        int to = Math.min(from + size, withDistance.size());
        List<ArtisanDTO> pageContent = withDistance.subList(from, to);

        return new PageImpl<>(pageContent, PageRequest.of(page, size), withDistance.size());
    }

    // Tri par Trust Score décroissant — dataset marketplace de taille raisonnable,
    // pas besoin de complexifier la requête SQL pour un MVP (cf. philosophie "Simplicity First").
    private Page<ArtisanDTO> sortByTrust(Page<ArtisanDTO> page) {
        List<ArtisanDTO> sorted = page.getContent().stream()
                .filter(a -> !a.isSuspended())
                .sorted(Comparator.comparingDouble((ArtisanDTO a) -> a.getTrust().getTotal()).reversed())
                .toList();
        return new PageImpl<>(sorted, page.getPageable(), page.getTotalElements());
    }

    private boolean isVisiblePublicly(Artisan artisan) {
        return artisan.getSuspendedUntil() == null || artisan.getSuspendedUntil().isBefore(LocalDateTime.now());
    }
}
