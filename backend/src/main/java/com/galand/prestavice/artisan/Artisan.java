package com.galand.prestavice.artisan;

import com.galand.prestavice.avis.Avis;
import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.user.User;
import com.galand.prestavice.ville.Town;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "artisans")
public class Artisan {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @Column(columnDefinition = "TEXT")
    private String bio;

    private boolean certified;

    private String quartier;

    // Coordonnées GPS précises (optionnelles) — permettent le tri "le plus
    // proche" et l'affichage sur carte (Leaflet/OpenStreetMap côté frontend).
    // Restent nullable à dessein : un artisan reste inscriptible et
    // trouvable via son quartier/ville sans jamais avoir posé de pin GPS.
    private Double latitude;
    private Double longitude;

    // Numéro utilisé pour la mise en relation WhatsApp (peut différer du login)
    private String whatsapp;

    @Builder.Default
    private int years = 0;

    private String coverPhoto;

    // Tarif de déplacement, en FCFA. 0 = devis gratuit.
    @Builder.Default
    private double calloutFee = 0;

    // Tarif horaire indicatif, en FCFA. 0 = non communiqué / forfait uniquement.
    @Builder.Default
    private double hourlyRate = 0;

    private String horaires;

    @Builder.Default
    private boolean urgent247 = false;

    @ElementCollection
    @CollectionTable(name = "artisan_diplomas", joinColumns = @JoinColumn(name = "artisan_id"))
    @Column(name = "diploma")
    private List<String> diplomas;

    @ElementCollection
    @CollectionTable(name = "artisan_certifications", joinColumns = @JoinColumn(name = "artisan_id"))
    @Column(name = "certification")
    private List<String> certifications;

    @ElementCollection
    @CollectionTable(name = "artisan_business_photos", joinColumns = @JoinColumn(name = "artisan_id"))
    @Column(name = "photo")
    private List<String> businessPhotos;

    private String verificationStatus;

    @Builder.Default
    private String verificationLevel = "NON_VERIFIE";

    @ElementCollection
    @CollectionTable(name = "artisan_verification_documents", joinColumns = @JoinColumn(name = "artisan_id"))
    @Column(name = "document", columnDefinition = "TEXT")
    private List<String> verificationDocuments;

    private String identityDocumentType;
    private String identityDocumentRef;
    private boolean phoneVerified;
    private boolean identityVerified;
    private boolean selfieVerified;
    private boolean addressVerified;
    private boolean qualificationVerified;
    private boolean referencesVerified;
    private Integer riskScore;
    private String adminReviewNote;
    private LocalDateTime submittedForVerificationAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime suspendedUntil;
    private String suspensionReason;

    @ElementCollection
    @CollectionTable(name = "artisan_portfolio", joinColumns = @JoinColumn(name = "artisan_id"))
    private List<PortfolioItem> portfolio;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "town_id")
    private Town town;

    @ManyToOne
    @JoinColumn(name = "profession_id")
    private Profession profession;

    @OneToMany(mappedBy = "artisan")
    private List<Avis> avis;
}
