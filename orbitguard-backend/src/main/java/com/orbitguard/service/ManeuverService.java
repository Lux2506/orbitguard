package com.orbitguard.service;

import com.orbitguard.model.ConjunctionEvent;
import com.orbitguard.model.ManeuverPlan;
import com.orbitguard.repository.ConjunctionEventRepository;
import com.orbitguard.repository.ManeuverPlanRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

/**
 * SIMPLIFIED: Uses linearized Clohessy-Wiltshire relative motion equations 
 * assuming circular reference orbit and impulsive burn. A production system 
 * would use full numerical propagation with the applied delta-v and re-screen 
 * to verify clearance.
 */
@Service
public class ManeuverService {

    private final ManeuverPlanRepository maneuverPlanRepository;
    private final ConjunctionEventRepository conjunctionEventRepository;
    private static final double MU = 398600.4418;
    private static final double A = 6928.0; // approx 550km altitude + earth radius

    public ManeuverService(ManeuverPlanRepository maneuverPlanRepository, ConjunctionEventRepository conjunctionEventRepository) {
        this.maneuverPlanRepository = maneuverPlanRepository;
        this.conjunctionEventRepository = conjunctionEventRepository;
    }

    public ManeuverPlan planManeuver(Long conjunctionEventId) {
        ConjunctionEvent event = conjunctionEventRepository.findById(conjunctionEventId).orElseThrow();
        
        double desiredMissDistance = 10.0;
        double leadTimeHours = 24.0; // Assume 24 hours before TCA as a simplistic approach
        double leadTimeSeconds = leadTimeHours * 3600;

        double n = Math.sqrt(MU / Math.pow(A, 3));
        double theta = n * leadTimeSeconds;
        double factor = Math.abs(4 * Math.sin(theta) - 3 * theta);
        
        double deltaV; // in km/s
        if (factor < 1e-6) {
            deltaV = desiredMissDistance / (3 * leadTimeSeconds);
        } else {
            deltaV = (desiredMissDistance * n) / factor;
        }
        
        double deltaV_ms = deltaV * 1000.0; // convert to m/s
        
        double msat = 500.0;
        double Isp = 300.0;
        double g0 = 9.80665;
        double fuelCostKg = msat * (1 - Math.exp(-deltaV_ms / (Isp * g0)));

        ManeuverPlan plan = new ManeuverPlan();
        plan.setConjunctionEventId(conjunctionEventId);
        plan.setBurnType("ALONG_TRACK");
        plan.setDeltaV(deltaV_ms);
        plan.setBurnTime(Instant.now().plusSeconds((long)(3600)).toString()); // placeholder
        plan.setLeadTimeHours(leadTimeHours);
        plan.setPreManeuverMiss(event.getMissDistance());
        plan.setPostManeuverMiss(desiredMissDistance);
        plan.setFuelCostKg(fuelCostKg);
        plan.setStatus("PLANNED");
        plan.setCreatedAt(Instant.now().toString());
        
        return maneuverPlanRepository.save(plan);
    }
}
