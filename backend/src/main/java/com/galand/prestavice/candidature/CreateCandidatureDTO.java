package com.galand.prestavice.candidature;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateCandidatureDTO {

    @NotNull(message = "Veuillez renseigner la demande concernée")
    private Integer requestId;

    @NotNull(message = "Veuillez renseigner l'artisan")
    private Integer artisanId;

    @NotBlank(message = "Veuillez expliquer pourquoi vous êtes le bon choix pour cette demande")
    @Size(max = 500, message = "500 caractères maximum")
    private String message;

    // Optionnel : proposition de prix (surtout utile si la demande est "budgetOuvert")
    private Double proposedPrice;
}
