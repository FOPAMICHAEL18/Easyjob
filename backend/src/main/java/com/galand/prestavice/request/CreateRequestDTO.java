package com.galand.prestavice.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class CreateRequestDTO {

    @NotNull(message = "Veuillez renseigner un utilisateur")
    private Integer userId;

    @NotNull(message = "Veuillez choisir une profession")
    private Integer professionId;

    @NotNull(message = "Veuillez choisir une ville")
    private Integer townId;

    private String titre;

    private String district;

    private String exactAddress;

    @NotBlank(message = "Veuillez décrire brièvement votre problème")
    @Size(min = 20, message = "La description doit contenir au moins 20 caractères")
    private String description;

    // Photos obligatoires : au moins 1, pour crédibiliser la demande et permettre
    // aux artisans d'évaluer le besoin avant de postuler (cf. §5 "Pourquoi les photos sont obligatoires")
    @NotNull(message = "Au moins une photo est requise")
    @Size(min = 1, max = 5, message = "Entre 1 et 5 photos")
    private List<String> photos;

    private Boolean budgetOuvert;

    // Budget en intervalle — requis si budgetOuvert = false
    private Double budgetMin;
    private Double budgetMax;

    private LocalDate firstPreferredDate;
    private LocalDate secondPreferredDate;

    private UrgenceLevel urgence;

    // Obligatoire si urgence = URGENT (20-200 caractères, cf. §4.2)
    @Size(max = 200, message = "200 caractères maximum")
    private String urgenceJustification;

    private Boolean certifiedOnly;
}
