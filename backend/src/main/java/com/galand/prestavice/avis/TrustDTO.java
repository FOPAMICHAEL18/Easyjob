package com.galand.prestavice.avis;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Trust Score Transparent — signature feature EasyJob (cf.
 * easyjob-philosophy-senior.md §4.1) : au lieu d'une note globale opaque,
 * le client voit le détail par critère.
 */
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class TrustDTO {
    private double quality;
    private double speed;
    private double comm;
    private double honesty;
    private double clean;
    private double total;
    private int reviewCount;
}
