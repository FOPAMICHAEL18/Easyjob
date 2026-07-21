package com.galand.prestavice.artisan;

import lombok.Data;

@Data
public class ReviewArtisanDTO {
    private String status;
    private Boolean phoneVerified;
    private Boolean identityVerified;
    private Boolean selfieVerified;
    private Boolean addressVerified;
    private Boolean qualificationVerified;
    private Boolean referencesVerified;
    private Integer riskScore;
    private String adminReviewNote;
    private String suspensionReason;
    private Integer suspensionDays;
}
