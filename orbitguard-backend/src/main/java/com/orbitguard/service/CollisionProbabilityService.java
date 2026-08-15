package com.orbitguard.service;

import org.springframework.stereotype.Service;

/**
 * SIMPLIFIED: Uses isotropic covariance assumption (sigma_x = sigma_y = sigma) 
 * and constant-density approximation (valid when R_hb/sigma << 1). 
 * A production system would use the actual covariance matrices from the CDM 
 * (Conjunction Data Message) and integrate over the hard-body disk.
 */
@Service
public class CollisionProbabilityService {

    public double computePc(double missDistanceKm, double relativeVelocityKmPerS, String rcsSize1, String rcsSize2) {
        double r1 = getRadius(rcsSize1);
        double r2 = getRadius(rcsSize2);
        
        // 2. R_hb = r1 + r2
        double rHb = r1 + r2;
        
        // 3. Assumed position uncertainty: sigma = 0.1 km
        double sigma = 0.1;
        
        // 5. Simplifies to: Pc = (R_hb² / (2 * sigma²)) * exp(-d² / (2 * sigma²))
        double pc = (rHb * rHb / (2 * sigma * sigma)) * Math.exp(-missDistanceKm * missDistanceKm / (2 * sigma * sigma));
        
        // 6. Clamp to [0, 1]
        return Math.min(1.0, Math.max(0.0, pc));
    }

    private double getRadius(String rcs) {
        if(rcs == null) return 0.001;
        switch(rcs.toUpperCase()) {
            case "LARGE": return 0.005;
            case "MEDIUM": return 0.003;
            case "SMALL": return 0.001;
            default: return 0.001;
        }
    }
}
