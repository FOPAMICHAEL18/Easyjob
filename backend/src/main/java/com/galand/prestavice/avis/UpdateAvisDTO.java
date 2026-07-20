package com.galand.prestavice.avis;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class UpdateAvisDTO {
    private String message;

    @Min(1) @Max(5) private Integer qualityNote;
    @Min(1) @Max(5) private Integer speedNote;
    @Min(1) @Max(5) private Integer communicationNote;
    @Min(1) @Max(5) private Integer honestyNote;
    @Min(1) @Max(5) private Integer cleanlinessNote;
}
