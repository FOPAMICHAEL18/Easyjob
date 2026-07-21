package com.galand.prestavice.artisan;

import com.galand.prestavice.avis.AvisService;
import com.galand.prestavice.avis.TrustDTO;
import com.galand.prestavice.candidature.Candidature;
import com.galand.prestavice.candidature.CandidatureRepository;
import com.galand.prestavice.favori.FavoriRepository;
import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.profession.ProfessionRepository;
import com.galand.prestavice.request.RequestRepository;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRepository;
import com.galand.prestavice.ville.Town;
import com.galand.prestavice.ville.TownRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class ArtisanMapper {
    private final UserRepository userRepository;
    private final TownRepository townRepository;
    private final ProfessionRepository professionRepository;
    private final AvisService avisService;
    private final RequestRepository requestRepository;
    private final FavoriRepository favoriRepository;
    private final CandidatureRepository candidatureRepository;

    public ArtisanDTO toDTO(Artisan artisan) {
        if (artisan == null) return null;

        long completedJobs = requestRepository.countCompletedByArtisan(artisan.getId());
        long favorisCount = favoriRepository.countByArtisanId(artisan.getId());
        TrustDTO trust = avisService.computeTrust(artisan.getId());
        String level = computeLevel(completedJobs, trust);
        int completude = computeCompletude(artisan, trust);
        String verificationLevel = computeVerificationLevel(artisan, completedJobs, trust);
        List<String> badges = computeBadges(artisan, completedJobs, trust, favorisCount);

        List<ArtisanDTO.PortfolioItemDTO> portfolioDTOs = artisan.getPortfolio() == null
                ? new ArrayList<>()
                : artisan.getPortfolio().stream()
                    .map(p -> ArtisanDTO.PortfolioItemDTO.builder().imageUrl(p.getImageUrl()).caption(p.getCaption()).build())
                    .toList();

        return ArtisanDTO.builder()
                .id(artisan.getId())
                .userId(artisan.getUser() != null ? artisan.getUser().getId() : null)
                .bio(artisan.getBio())
                .certified(artisan.isCertified())
                .firstname(artisan.getUser() != null ? artisan.getUser().getFirstname() : null)
                .lastname(artisan.getUser() != null ? artisan.getUser().getLastname() : null)
                .phone(artisan.getUser() != null ? artisan.getUser().getPhone() : null)
                .email(artisan.getUser() != null ? artisan.getUser().getEmail() : null)
                .whatsapp(artisan.getWhatsapp() != null ? artisan.getWhatsapp() : (artisan.getUser() != null ? artisan.getUser().getPhone() : null))
                .picture(artisan.getUser() != null ? artisan.getUser().getPicture() : null)
                .coverPhoto(artisan.getCoverPhoto())
                .townId(artisan.getTown() != null ? artisan.getTown().getId() : null)
                .town(artisan.getTown() != null ? artisan.getTown().getName() : null)
                .professionId(artisan.getProfession() != null ? artisan.getProfession().getId() : null)
                .profession(artisan.getProfession() != null ? artisan.getProfession().getName() : null)
                .quartier(artisan.getQuartier())
                .latitude(artisan.getLatitude())
                .longitude(artisan.getLongitude())
                .years(artisan.getYears())
                .calloutFee(artisan.getCalloutFee())
                .hourlyRate(artisan.getHourlyRate())
                .horaires(artisan.getHoraires())
                .urgent247(artisan.isUrgent247())
                .diplomas(artisan.getDiplomas() != null ? artisan.getDiplomas() : new ArrayList<>())
                .certifications(artisan.getCertifications() != null ? artisan.getCertifications() : new ArrayList<>())
                .businessPhotos(artisan.getBusinessPhotos() != null ? artisan.getBusinessPhotos() : new ArrayList<>())
                .verificationStatus(artisan.getVerificationStatus())
                .verificationLevel(verificationLevel)
                .verificationDocuments(artisan.getVerificationDocuments() != null ? artisan.getVerificationDocuments() : new ArrayList<>())
                .identityDocumentType(artisan.getIdentityDocumentType())
                .identityDocumentRef(maskDocumentRef(artisan.getIdentityDocumentRef()))
                .phoneVerified(artisan.isPhoneVerified())
                .identityVerified(artisan.isIdentityVerified())
                .selfieVerified(artisan.isSelfieVerified())
                .addressVerified(artisan.isAddressVerified())
                .qualificationVerified(artisan.isQualificationVerified())
                .referencesVerified(artisan.isReferencesVerified())
                .riskScore(artisan.getRiskScore() != null ? artisan.getRiskScore() : 50)
                .adminReviewNote(artisan.getAdminReviewNote())
                .submittedForVerificationAt(artisan.getSubmittedForVerificationAt())
                .reviewedAt(artisan.getReviewedAt())
                .suspendedUntil(artisan.getSuspendedUntil())
                .suspensionReason(artisan.getSuspensionReason())
                .suspended(isSuspended(artisan))
                .level(level)
                .completedJobs((int) completedJobs)
                .favorisCount((int) favorisCount)
                .completude(completude)
                .badges(badges)
                .portfolio(portfolioDTOs)
                .trust(trust)
                .build();
    }

    /**
     * Niveau calculé par la plateforme à partir de PLUSIEURS critères — jamais
     * déclaré par l'artisan lui-même. Le nombre de missions seul ne suffit pas :
     * un artisan avec beaucoup de missions mais une mauvaise note reste plafonné
     * (cf. discussion produit — le niveau doit refléter la qualité réelle, pas
     * juste le volume).
     */
    private String computeLevel(long completedJobs, TrustDTO trust) {
        boolean goodRating = trust.getReviewCount() >= 10 && trust.getTotal() >= 4.5;
        boolean decentRating = trust.getReviewCount() == 0 || trust.getTotal() >= 4.0;

        if (completedJobs >= 25 && goodRating) return "Maître";
        if (completedJobs >= 5 && decentRating) return "Compagnon";
        return "Apprenti";
    }

    /**
     * Complétude du profil (0-100) — formule documentée dans
     * easyjob-regles-gestion.md RG-6.2. Un profil à 100% est mis en avant
     * dans les résultats de recherche (cf. ArtisanService.sortByTrust, à
     * terme pondérable par ce score).
     */
    private int computeCompletude(Artisan artisan, TrustDTO trust) {
        int score = 0;
        if (isNotBlank(artisan.getBio()) && isNotBlank(artisan.getHoraires())) score += 20;
        if (artisan.getPortfolio() != null && artisan.getPortfolio().size() >= 3) score += 15;
        if (artisan.getProfession() != null && artisan.getTown() != null && isNotBlank(artisan.getQuartier())) score += 15;
        if (artisan.getYears() > 0 && (artisan.getCalloutFee() > 0 || artisan.getHourlyRate() > 0)) score += 10;
        if (artisan.getDiplomas() != null && !artisan.getDiplomas().isEmpty()) score += 10;
        if (artisan.getCertifications() != null && !artisan.getCertifications().isEmpty()) score += 10;
        if (artisan.getBusinessPhotos() != null && !artisan.getBusinessPhotos().isEmpty()) score += 10;
        if (trust.getTotal() >= 4.0 && trust.getReviewCount() > 0) score += 25;
        if (artisan.isCertified()) score += 20;
        return Math.min(score, 100);
    }

    private boolean isNotBlank(String s) {
        return s != null && !s.isBlank();
    }

    private List<String> computeBadges(Artisan artisan, long completedJobs, TrustDTO trust, long favorisCount) {
        List<String> badges = new ArrayList<>();
        if (artisan.isCertified()) badges.add("verifie");
        if (artisan.isIdentityVerified()) badges.add("identite");
        if (artisan.isQualificationVerified()) badges.add("metier-verifie");
        if (trust.getReviewCount() >= 5 && trust.getTotal() >= 4.5) badges.add("top-note");
        if (favorisCount >= 10) badges.add("populaire");
        if (completedJobs < 5) badges.add("nouveau");
        if (isRapide(artisan.getId())) badges.add("rapide");
        return badges;
    }

    /**
     * Badge "🚀 Rapide" (§2.10) : accepte/postule en moins de 2h en moyenne.
     * Calculé sur le délai entre la publication de la demande et la candidature
     * de l'artisan. Nécessite au moins 3 candidatures pour être statistiquement
     * représentatif (évite qu'une seule réponse rapide donne le badge).
     */
    private boolean isRapide(Integer artisanId) {
        List<Candidature> candidatures = candidatureRepository.findByArtisanId(artisanId);
        List<Candidature> withRequest = candidatures.stream()
                .filter(c -> c.getRequest() != null && c.getRequest().getCreatedAt() != null && c.getCreatedAt() != null)
                .toList();
        if (withRequest.size() < 3) return false;

        double avgMinutes = withRequest.stream()
                .mapToLong(c -> Duration.between(c.getRequest().getCreatedAt(), c.getCreatedAt()).toMinutes())
                .average()
                .orElse(Double.MAX_VALUE);
        return avgMinutes >= 0 && avgMinutes <= 120;
    }

    public Artisan toEntity(CreateArtisanDTO dto) {
        if (dto == null) return null;
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + dto.getUserId()));

        Town town = townRepository.findById(dto.getTownId())
                .orElseThrow(() -> new RuntimeException("Ville introuvable avec l'id : " + dto.getTownId()));

        Profession profession = professionRepository.findById(dto.getProfessionId())
                .orElseThrow(() -> new RuntimeException("Profession introuvable avec l'id : " + dto.getProfessionId()));

        return Artisan.builder()
                .bio(dto.getBio())
                .certified(false)
                .user(user)
                .town(town)
                .profession(profession)
                .quartier(dto.getQuartier())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .whatsapp(dto.getWhatsapp() != null ? dto.getWhatsapp() : user.getPhone())
                .years(dto.getYears() != null ? dto.getYears() : 0)
                .calloutFee(dto.getCalloutFee() != null ? dto.getCalloutFee() : 0)
                .hourlyRate(dto.getHourlyRate() != null ? dto.getHourlyRate() : 0)
                .horaires(dto.getHoraires())
                .urgent247(dto.getUrgent247() != null && dto.getUrgent247())
                .diplomas(dto.getDiplomas())
                .certifications(dto.getCertifications())
                .businessPhotos(dto.getBusinessPhotos())
                .verificationStatus("BROUILLON")
                .verificationLevel("NON_VERIFIE")
                .verificationDocuments(dto.getVerificationDocuments())
                .identityDocumentType(dto.getIdentityDocumentType())
                .identityDocumentRef(dto.getIdentityDocumentRef())
                .phoneVerified(false)
                .identityVerified(false)
                .selfieVerified(false)
                .addressVerified(false)
                .qualificationVerified(false)
                .referencesVerified(false)
                .riskScore(50)
                .portfolio(dto.getPortfolio())
                .build();
    }

    public List<ArtisanDTO> toDTOList(List<Artisan> artisanList) {
        return artisanList.stream().map(this::toDTO).toList();
    }

    private String computeVerificationLevel(Artisan artisan, long completedJobs, TrustDTO trust) {
        if (isSuspended(artisan)) return "SUSPENDU";
        if (artisan.isIdentityVerified() && artisan.isQualificationVerified()
                && trust.getReviewCount() >= 3 && trust.getTotal() >= 4.2 && completedJobs >= 3) {
            return "FIABLE_EASYJOB";
        }
        if (artisan.isIdentityVerified() && artisan.isQualificationVerified()) return "METIER_VERIFIE";
        if (artisan.isIdentityVerified()) return "IDENTITE_VERIFIEE";
        return "NON_VERIFIE";
    }

    private boolean isSuspended(Artisan artisan) {
        return artisan.getSuspendedUntil() != null && artisan.getSuspendedUntil().isAfter(LocalDateTime.now());
    }

    private String maskDocumentRef(String ref) {
        if (ref == null || ref.isBlank()) return null;
        String clean = ref.trim();
        if (clean.length() <= 4) return "****";
        return "****" + clean.substring(clean.length() - 4);
    }
}
