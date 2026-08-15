package com.orbitguard.model;

import jakarta.persistence.*;

@Entity
@Table(name = "tracked_objects")
public class TrackedObject {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private int noradCatId;
    private String objectName;
    private String objectType;
    private boolean isProtected;
    private String epoch;
    private double meanMotion;
    private double eccentricity;
    private double inclination;
    private double raOfAscNode;
    private double argOfPericenter;
    private double meanAnomaly;
    private double bstar;
    private double semimajorAxis;
    private double period;
    private double apoapsis;
    private double periapsis;
    private String rcsSize;
    private String countryCode;

    public TrackedObject() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getNoradCatId() { return noradCatId; }
    public void setNoradCatId(int noradCatId) { this.noradCatId = noradCatId; }

    public String getObjectName() { return objectName; }
    public void setObjectName(String objectName) { this.objectName = objectName; }

    public String getObjectType() { return objectType; }
    public void setObjectType(String objectType) { this.objectType = objectType; }

    public boolean getIsProtected() { return isProtected; }
    public void setIsProtected(boolean isProtected) { this.isProtected = isProtected; }

    public String getEpoch() { return epoch; }
    public void setEpoch(String epoch) { this.epoch = epoch; }

    public double getMeanMotion() { return meanMotion; }
    public void setMeanMotion(double meanMotion) { this.meanMotion = meanMotion; }

    public double getEccentricity() { return eccentricity; }
    public void setEccentricity(double eccentricity) { this.eccentricity = eccentricity; }

    public double getInclination() { return inclination; }
    public void setInclination(double inclination) { this.inclination = inclination; }

    public double getRaOfAscNode() { return raOfAscNode; }
    public void setRaOfAscNode(double raOfAscNode) { this.raOfAscNode = raOfAscNode; }

    public double getArgOfPericenter() { return argOfPericenter; }
    public void setArgOfPericenter(double argOfPericenter) { this.argOfPericenter = argOfPericenter; }

    public double getMeanAnomaly() { return meanAnomaly; }
    public void setMeanAnomaly(double meanAnomaly) { this.meanAnomaly = meanAnomaly; }

    public double getBstar() { return bstar; }
    public void setBstar(double bstar) { this.bstar = bstar; }

    public double getSemimajorAxis() { return semimajorAxis; }
    public void setSemimajorAxis(double semimajorAxis) { this.semimajorAxis = semimajorAxis; }

    public double getPeriod() { return period; }
    public void setPeriod(double period) { this.period = period; }

    public double getApoapsis() { return apoapsis; }
    public void setApoapsis(double apoapsis) { this.apoapsis = apoapsis; }

    public double getPeriapsis() { return periapsis; }
    public void setPeriapsis(double periapsis) { this.periapsis = periapsis; }

    public String getRcsSize() { return rcsSize; }
    public void setRcsSize(String rcsSize) { this.rcsSize = rcsSize; }

    public String getCountryCode() { return countryCode; }
    public void setCountryCode(String countryCode) { this.countryCode = countryCode; }
}
