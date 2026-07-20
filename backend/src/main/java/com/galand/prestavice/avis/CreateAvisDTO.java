package com.galand.prestavice.avis;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class CreateAvisDTO {

    @NotNull(message = "Veuillez renseigner la demande d'intervention concernée")
    private Integer requestId;

    @NotNull(message = "Veuillez renseigner l'artisan concerné")
    private Integer artisanId;

    @NotNull(message = "Veuillez renseigner l'utilisateur")
    private Integer userId;

    @NotBlank(message = "Veuillez laisser un commentaire")
    private String message;

    @Min(1) @Max(5) @NotNull(message = "Note qualité requise")
    private Integer qualityNote;

    @Min(1) @Max(5) @NotNull(message = "Note délai requise")
    private Integer speedNote;

    @Min(1) @Max(5) @NotNull(message = "Note communication requise")
    private Integer communicationNote;

    @Min(1) @Max(5) @NotNull(message = "Note honnêteté requise")
    private Integer honestyNote;

    @Min(1) @Max(5) @NotNull(message = "Note propreté requise")
    private Integer cleanlinessNote;

    @jakarta.validation.constraints.Size(max = 3, message = "3 photos maximum")
    private java.util.List<String> photos;
}
