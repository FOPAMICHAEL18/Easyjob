package com.galand.prestavice.candidature;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.request.Request;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

/**
 * Candidature d'un artisan à une demande d'intervention — équivalent d'une
 * "proposal" Upwork. Plusieurs artisans peuvent postuler à la même demande ;
 * le CLIENT choisit ensuite qui il retient (cf. CandidatureService.choisir).
 * EasyJob n'assigne jamais un artisan automatiquement au premier arrivé.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "candidatures", uniqueConstraints = @UniqueConstraint(columnNames = {"request_id", "artisan_id"}))
public class Candidature {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @Column(columnDefinition = "TEXT")
    private String message;

    // Proposition de prix de l'artisan — pertinent surtout si la demande est
    // "budgetOuvert" (le client laisse les artisans proposer un prix).
    private Double proposedPrice;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private CandidatureStatus status = CandidatureStatus.PENDING;

    @ManyToOne
    @JoinColumn(name = "request_id")
    private Request request;

    @ManyToOne
    @JoinColumn(name = "artisan_id")
    private Artisan artisan;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
