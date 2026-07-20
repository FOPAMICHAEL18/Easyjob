package com.galand.prestavice.signalement;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Signalement client -> artisan (arnaque, qualité faible, non-professionnel...)
 * OU artisan -> client (harcèlement, non-paiement...) — cf.
 * EasyJob-Fonctionnalites-Completes.md §1.11, §2.9 et easyjob-regles-gestion.md RG-5.3.
 * Traitement admin sous 48h (délai indicatif, hors périmètre applicatif MVP).
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "signalements")
public class Signalement {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @Enumerated(EnumType.STRING)
    private MotifSignalement motif;

    @NotBlank
    @Column(columnDefinition = "TEXT")
    private String description;

    // Preuve optionnelle (capture d'écran, photo) — URL
    private String proofUrl;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private SignalementStatus status = SignalementStatus.PENDING;

    // Auteur du signalement (client OU artisan)
    @ManyToOne
    @JoinColumn(name = "reporter_id")
    private User reporter;

    // Cible si un artisan est signalé (par un client)
    @ManyToOne
    @JoinColumn(name = "reported_artisan_id", nullable = true)
    private Artisan reportedArtisan;

    // Cible si un client est signalé (par un artisan)
    @ManyToOne
    @JoinColumn(name = "reported_user_id", nullable = true)
    private User reportedUser;

    // Demande concernée (optionnelle, aide au contexte)
    @ManyToOne
    @JoinColumn(name = "request_id", nullable = true)
    private Request request;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
