package com.galand.prestavice.avis;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Évaluation d'un artisan par un client, après une demande complétée.
 * Trust score transparent multi-critères (cf. easyjob-philosophy-senior.md §4.1) :
 * qualité, délai, communication, honnêteté, propreté — au lieu d'une simple
 * note globale opaque.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "avis")
public class Avis {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    private String message;

    @Min(1) @Max(5)
    private int qualityNote;

    @Min(1) @Max(5)
    private int speedNote;

    @Min(1) @Max(5)
    private int communicationNote;

    @Min(1) @Max(5)
    private int honestyNote;

    @Min(1) @Max(5)
    private int cleanlinessNote;

    // Photos du résultat final — max 3, recommandées pour crédibiliser l'avis (cf. §1.10)
    @ElementCollection
    @CollectionTable(name = "avis_photos", joinColumns = @JoinColumn(name = "avis_id"))
    @Column(name = "photo_url")
    private java.util.List<String> photos;

    // Réponse de l'artisan à un avis < 3⭐ (§2.9) — visible publiquement seulement
    // après validation admin, pour éviter les dérives (insultes, pression sur le client)
    @Column(columnDefinition = "TEXT")
    private String reponseArtisan;

    @Builder.Default
    private boolean reponseValidee = false;

    @OneToOne
    @JoinColumn(name = "request_id", unique = true)
    private Request request;

    @ManyToOne
    @JoinColumn(name = "artisan_id")
    private Artisan artisan;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    @Transient
    public double getAverageNote() {
        return (qualityNote + speedNote + communicationNote + honestyNote + cleanlinessNote) / 5.0;
    }
}
