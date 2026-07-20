package com.galand.prestavice.geo;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

/**
 * Test unitaire pur (aucun Spring, aucune base) sur le calcul de distance
 * GPS. Distances de référence vérifiées manuellement (villes/repères réels)
 * pour s'assurer que la formule de Haversine est correctement implémentée.
 */
class GeoUtilsTest {

    @Test
    void distance_between_identical_points_should_be_zero() {
        double d = GeoUtils.distanceKm(4.0511, 9.7679, 4.0511, 9.7679);
        assertThat(d).isEqualTo(0.0);
    }

    @Test
    void distance_between_douala_and_yaounde_should_be_around_195km() {
        // Douala (4.0511, 9.7679) -> Yaoundé (3.8480, 11.5021)
        // Distance à vol d'oiseau réelle : ~195 km
        double d = GeoUtils.distanceKm(4.0511, 9.7679, 3.8480, 11.5021);
        assertThat(d).isCloseTo(195.0, within(10.0));
    }

    @Test
    void distance_between_two_close_points_in_the_same_neighbourhood_should_be_small() {
        // Deux points à Bonanjo, Douala, séparés d'environ 500m
        double d = GeoUtils.distanceKm(4.0480, 9.6950, 4.0520, 9.6980);
        assertThat(d).isLessThan(1.0);
    }

    @Test
    void distance_should_be_symmetric() {
        double d1 = GeoUtils.distanceKm(4.0511, 9.7679, 3.8480, 11.5021);
        double d2 = GeoUtils.distanceKm(3.8480, 11.5021, 4.0511, 9.7679);
        assertThat(d1).isCloseTo(d2, within(0.0001));
    }
}
