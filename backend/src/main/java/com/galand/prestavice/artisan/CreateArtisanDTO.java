package com.galand.prestavice.artisan;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.util.List;

@Data
public class CreateArtisanDTO {

    @NotNull(message = "Il faut avoir préalablement créé un compte utilisateur")
    private Integer userId;

    @NotBlank(message = "Veuillez entrer une description de votre profil")
    private String bio;

    @NotNull(message = "Veuillez choisir une ville")
    private Integer townId;

    @NotNull(message = "Veuillez choisir une profession")
    private Integer professionId;

    private String quartier;
    private String whatsapp;
    private Integer years;
    private Double calloutFee;
    private Double hourlyRate;
    private String horaires;
    private Boolean urgent247;
    private List<String> diplomas;
    private List<String> certifications;
    private List<String> businessPhotos;
    private List<PortfolioItem> portfolio;
    private List<String> verificationDocuments;
    private String identityDocumentType;
    private String identityDocumentRef;

    @DecimalMin(value = "-90.0", message = "Latitude invalide")
    @DecimalMax(value = "90.0", message = "Latitude invalide")
    private Double latitude;

    @DecimalMin(value = "-180.0", message = "Longitude invalide")
    @DecimalMax(value = "180.0", message = "Longitude invalide")
    private Double longitude;
}
