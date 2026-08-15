package com.orbitguard.model;

import jakarta.persistence.*;

@Entity
@Table(name = "conjunction_events")
public class ConjunctionEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long protectedObjectId;
    private Long debrisObjectId;
    private String protectedObjectName;
    private String debrisObjectName;
    private String tca;
    private double missDistance;
    private double relativeVelocity;
    private double collisionProbability;
    private String riskLevel;
    private String status;
    private String createdAt;

    public ConjunctionEvent() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getProtectedObjectId() { return protectedObjectId; }
    public void setProtectedObjectId(Long protectedObjectId) { this.protectedObjectId = protectedObjectId; }

    public Long getDebrisObjectId() { return debrisObjectId; }
    public void setDebrisObjectId(Long debrisObjectId) { this.debrisObjectId = debrisObjectId; }

    public String getProtectedObjectName() { return protectedObjectName; }
    public void setProtectedObjectName(String protectedObjectName) { this.protectedObjectName = protectedObjectName; }

    public String getDebrisObjectName() { return debrisObjectName; }
    public void setDebrisObjectName(String debrisObjectName) { this.debrisObjectName = debrisObjectName; }

    public String getTca() { return tca; }
    public void setTca(String tca) { this.tca = tca; }

    public double getMissDistance() { return missDistance; }
    public void setMissDistance(double missDistance) { this.missDistance = missDistance; }

    public double getRelativeVelocity() { return relativeVelocity; }
    public void setRelativeVelocity(double relativeVelocity) { this.relativeVelocity = relativeVelocity; }

    public double getCollisionProbability() { return collisionProbability; }
    public void setCollisionProbability(double collisionProbability) { this.collisionProbability = collisionProbability; }

    public String getRiskLevel() { return riskLevel; }
    public void setRiskLevel(String riskLevel) { this.riskLevel = riskLevel; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
