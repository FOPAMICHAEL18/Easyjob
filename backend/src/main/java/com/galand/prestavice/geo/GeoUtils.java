package com.galand.prestavice.geo;

/**
 * Calcul de distance entre deux points GPS (formule de Haversine).
 *
 * Choix volontaire : ce calcul se fait en mémoire côté Java plutôt que via
 * les fonctions spatiales MySQL (ST_Distance_Sphere) ou une colonne de type
 * POINT. Pour un marketplace local (dataset de quelques centaines/milliers
 * d'artisans), c'est largement suffisant et ça évite une dépendance à une
 * config spatiale spécifique à la version de MySQL — cohérent avec le choix
 * déjà fait ailleurs dans le projet de trier par Trust Score en mémoire
 * plutôt que par une requête SQL complexe (philosophie "Simplicity First").
 */
public final class GeoUtils {

    private static final double EARTH_RADIUS_KM = 6371.0;

    private GeoUtils() {}

    /**
     * Distance en kilomètres entre deux points GPS (latitude/longitude en degrés décimaux).
     */
    public static double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return EARTH_RADIUS_KM * c;
    }
}
