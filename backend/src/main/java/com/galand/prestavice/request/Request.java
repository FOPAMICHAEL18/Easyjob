package com.galand.prestavice.request;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.user.User;
import com.galand.prestavice.ville.Town;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.util.List;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "requests")
public class Request {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    private String titre;

    // Localisation
    private String district;
    private String exactAddress;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ElementCollection
    @CollectionTable(name = "request_photos", joinColumns = @JoinColumn(name = "request_id"))
    @Column(name = "photo_url")
    private List<String> photos;

    // Budget en intervalle — si budgetOuvert=true, le client laisse les artisans proposer un prix.
    // Sinon, l'artisan doit proposer un prix dans [budgetMin, budgetMax] (cf. EasyJob-Fonctionnalites-Completes.md §5).
    @Builder.Default
    private boolean budgetOuvert = true;
    private Double budgetMin;
    private Double budgetMax;

    // Dates souhaitées pour l'intervention (optionnelles)
    private LocalDate firstPreferredDate;
    private LocalDate secondPreferredDate;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private UrgenceLevel urgence = UrgenceLevel.STANDARD;

    // Justification obligatoire pour une demande URGENT (20-200 caractères, cf. règles anti-abus §4.2)
    @Column(columnDefinition = "TEXT")
    private String urgenceJustification;

    // Frais d'urgence ajoutés au budget (+1000 FCFA, partagés artisan/EasyJob) — 0 si non urgent
    @Builder.Default
    private double urgenceFrais = 0;

    // Un artisan intervenu peut signaler que la demande n'était en réalité pas urgente (cf. §4.3)
    @Builder.Default
    private int flagsNonUrgent = 0;

    @Builder.Default
    private boolean certifiedOnly = false;

    // Statut de la demande
    @Enumerated(EnumType.STRING)
    private RequestStatus status;

    // Relations
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "profession_id")
    private Profession profession;

    @ManyToOne
    @JoinColumn(name = "town_id")
    private Town town;

    @ManyToOne
    @JoinColumn(name = "artisan_id", nullable = true)
    private Artisan artisan;        // Assigné après acceptation

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
