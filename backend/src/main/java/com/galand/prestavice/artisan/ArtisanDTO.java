package com.galand.prestavice.artisan;

import com.galand.prestavice.avis.TrustDTO;
import lombok.Builder;
import lombok.Data;

import java.util.List;
import java.time.LocalDateTime;

@Data
@Builder
public class ArtisanDTO {

    private int id;
    private Integer userId;

    private String firstname;
    private String lastname;
    private String phone;
    private String whatsapp;
    private String email;
    private String picture;
    private String coverPhoto;

    private String bio;

    private Integer townId;
    private String town;
    private Integer professionId;
    private String profession;
    private String quartier;

    private Double latitude;
    private Double longitude;
    // Renseigné uniquement quand la recherche est faite avec un point de
    // référence (géolocalisation du client) — null sinon.
    private Double distanceKm;

    private int years;
    private double calloutFee;
    private double hourlyRate;
    private String horaires;
    private boolean urgent247;
    private List<String> diplomas;
    private List<String> certifications;
    private List<String> businessPhotos;
    private String verificationStatus;
    private String verificationLevel;
    private List<String> verificationDocuments;
    private String identityDocumentType;
    private String identityDocumentRef;
    private boolean phoneVerified;
    private boolean identityVerified;
    private boolean selfieVerified;
    private boolean addressVerified;
    private boolean qualificationVerified;
    private boolean referencesVerified;
    private int riskScore;
    private String adminReviewNote;
    private LocalDateTime submittedForVerificationAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime suspendedUntil;
    private String suspensionReason;
    private boolean suspended;

    private boolean certified;
    private String level;          // Apprenti / Compagnon / Maître — calculé par la plateforme, jamais choisi par l'artisan
    private int completedJobs;
    private int favorisCount;

    // Complétude du profil (0-100), formule documentée dans easyjob-regles-gestion.md RG-6.2.
    // Sert à inciter l'artisan à compléter son profil (jauge affichée côté dashboard) et à
    // pondérer sa mise en avant dans les résultats de recherche.
    private int completude;

    private List<String> badges;
    private List<PortfolioItemDTO> portfolio;

    private TrustDTO trust;

    @Data
    @Builder
    public static class PortfolioItemDTO {
        private String imageUrl;
        private String caption;
    }
}
