package com.galand.prestavice.signalement;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class SignalementDTO {
    private Integer id;
    private String motif;
    private String description;
    private String proofUrl;
    private String status;

    private Integer reporterId;
    private String reporterFirstname;
    private String reporterLastname;

    private Integer reportedArtisanId;
    private String reportedArtisanFirstname;
    private String reportedArtisanLastname;

    private Integer reportedUserId;
    private String reportedUserFirstname;
    private String reportedUserLastname;

    private Integer requestId;
    private LocalDateTime createdAt;
}
