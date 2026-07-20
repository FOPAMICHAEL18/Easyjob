package com.galand.prestavice.signalement;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CreateSignalementDTO {

    @NotNull(message = "Veuillez renseigner l'auteur du signalement")
    private Integer reporterId;

    @NotNull(message = "Veuillez préciser un motif")
    private MotifSignalement motif;

    @NotBlank(message = "Merci de décrire le problème")
    @Size(max = 500, message = "500 caractères maximum")
    private String description;

    private String proofUrl;

    // Exactement l'un des deux doit être renseigné selon qui signale qui
    private Integer reportedArtisanId;
    private Integer reportedUserId;

    private Integer requestId;
}
