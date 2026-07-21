package com.galand.prestavice.artisan;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import lombok.Data;

import java.util.List;

@Data
public class UpdateArtisanDTO {

    private String bio;
    private Integer townId;
    private Integer professionId;
    private String quartier;
    private String whatsapp;
    private Integer years;
    private Double calloutFee;
    private Double hourlyRate;
    private String horaires;
    private Boolean urgent247;
    private String coverPhoto;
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
