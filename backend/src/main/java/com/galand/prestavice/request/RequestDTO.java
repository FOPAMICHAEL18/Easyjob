package com.galand.prestavice.request;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RequestDTO {

    private Integer id;
    private String titre;

    private String district;
    private String exactAddress;
    private String description;
    private List<String> photos;

    private boolean budgetOuvert;
    private Double budgetMin;
    private Double budgetMax;

    private LocalDate firstPreferredDate;
    private LocalDate secondPreferredDate;

    private String urgence;
    private String urgenceJustification;
    private double urgenceFrais;
    private int flagsNonUrgent;
    private boolean certifiedOnly;
    private String status;

    private Integer townId;
    private String town;
    private Integer professionId;
    private String profession;

    private Integer userId;
    private String userFirstname;
    private String userLastname;
    private String userPhone;

    private Integer artisanId;
    private String artisanFirstname;
    private String artisanLastname;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
