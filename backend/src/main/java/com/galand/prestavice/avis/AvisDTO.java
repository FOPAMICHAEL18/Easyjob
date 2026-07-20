package com.galand.prestavice.avis;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class AvisDTO {
    private Integer id;
    private String message;

    private int qualityNote;
    private int speedNote;
    private int communicationNote;
    private int honestyNote;
    private int cleanlinessNote;
    private double averageNote;
    private java.util.List<String> photos;
    private String reponseArtisan;
    private boolean reponseValidee;

    private Integer requestId;
    private Integer artisanId;

    private String userFirstname;
    private String userLastname;

    private String artisanFirstname;
    private String artisanLastname;

    private LocalDateTime createdAt;
}
