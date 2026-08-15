package com.orbitguard.model;

import jakarta.persistence.*;

@Entity
@Table(name = "maneuver_plans")
public class ManeuverPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long conjunctionEventId;
    private String burnType;
    private double deltaV;
    private String burnTime;
    private double leadTimeHours;
    private double preManeuverMiss;
    private double postManeuverMiss;
    private double fuelCostKg;
    private String status;
    private String createdAt;

    public ManeuverPlan() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getConjunctionEventId() { return conjunctionEventId; }
    public void setConjunctionEventId(Long conjunctionEventId) { this.conjunctionEventId = conjunctionEventId; }

    public String getBurnType() { return burnType; }
    public void setBurnType(String burnType) { this.burnType = burnType; }

    public double getDeltaV() { return deltaV; }
    public void setDeltaV(double deltaV) { this.deltaV = deltaV; }

    public String getBurnTime() { return burnTime; }
    public void setBurnTime(String burnTime) { this.burnTime = burnTime; }

    public double getLeadTimeHours() { return leadTimeHours; }
    public void setLeadTimeHours(double leadTimeHours) { this.leadTimeHours = leadTimeHours; }

    public double getPreManeuverMiss() { return preManeuverMiss; }
    public void setPreManeuverMiss(double preManeuverMiss) { this.preManeuverMiss = preManeuverMiss; }

    public double getPostManeuverMiss() { return postManeuverMiss; }
    public void setPostManeuverMiss(double postManeuverMiss) { this.postManeuverMiss = postManeuverMiss; }

    public double getFuelCostKg() { return fuelCostKg; }
    public void setFuelCostKg(double fuelCostKg) { this.fuelCostKg = fuelCostKg; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
