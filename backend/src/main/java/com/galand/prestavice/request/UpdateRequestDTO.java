package com.galand.prestavice.request;

import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class UpdateRequestDTO {

    private String titre;
    private String district;
    private String exactAddress;
    private String description;

    @Size(max = 5, message = "Vous ne pouvez pas joindre plus de 5 photos")
    private List<String> photos;

    private Boolean budgetOuvert;
    private Double budgetMin;
    private Double budgetMax;

    private LocalDate firstPreferredDate;
    private LocalDate secondPreferredDate;

    private UrgenceLevel urgence;

    @Size(max = 200, message = "200 caractères maximum")
    private String urgenceJustification;

    private Boolean certifiedOnly;
}
