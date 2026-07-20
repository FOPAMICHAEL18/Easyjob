package com.galand.prestavice.candidature;

import com.galand.prestavice.avis.TrustDTO;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
public class CandidatureDTO {
    private Integer id;
    private String message;
    private Double proposedPrice;
    private String status;

    private Integer requestId;
    private String requestTitre;

    private Integer artisanId;
    private String artisanFirstname;
    private String artisanLastname;
    private String artisanPicture;
    private String artisanWhatsapp;
    private String artisanProfession;
    private String artisanLevel;
    private List<String> artisanBadges;
    private TrustDTO artisanTrust;
    private int artisanCompletedJobs;

    private LocalDateTime createdAt;
}
