package com.polisync.polisync.util;

/**
 * Geographic utility methods.
 * Uses the Haversine formula for great-circle distance calculations.
 * No external dependencies — pure math.
 */
public final class GeoUtils {

    private static final double EARTH_RADIUS_KM = 6371.0;

    private GeoUtils() {}

    /**
     * Calculates the distance in kilometres between two lat/lng points.
     */
    public static double distanceKm(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    /**
     * Returns the approximate latitude delta for a given radius in km.
     * 1 degree latitude ≈ 111 km.
     */
    public static double latDelta(double radiusKm) {
        return radiusKm / 111.0;
    }

    /**
     * Returns the approximate longitude delta for a given radius in km at a given latitude.
     */
    public static double lngDelta(double radiusKm, double latitude) {
        double cosLat = Math.cos(Math.toRadians(latitude));
        if (cosLat == 0) return 180.0;
        return radiusKm / (111.0 * cosLat);
    }

    /**
     * Bounding box: [minLat, maxLat, minLng, maxLng] for a centre point and radius.
     */
    public static double[] boundingBox(double lat, double lng, double radiusKm) {
        double dLat = latDelta(radiusKm);
        double dLng = lngDelta(radiusKm, lat);
        return new double[]{lat - dLat, lat + dLat, lng - dLng, lng + dLng};
    }
}
