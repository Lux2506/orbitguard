package com.orbitguard.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.orbitguard.model.TrackedObject;
import com.orbitguard.repository.TrackedObjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class TleIngestService {

    private final TrackedObjectRepository repository;
    private final RestTemplate restTemplate;

    public TleIngestService(TrackedObjectRepository repository) {
        this.repository = repository;
        this.restTemplate = new RestTemplate();
    }

    /**
     * Load mock dataset of 15 debris objects + 1 protected satellite.
     * 
     * Objects #6 (IRIDIUM 33 DEB A) and #13 (ATLAS 5 CENTAUR DEB) are configured
     * with orbital elements very close to the protected satellite to guarantee
     * close conjunctions (miss distance < 2 km) for a compelling demo.
     * 
     * All orbital elements are realistic for LEO objects at 400-800 km altitude.
     */
    public void ingestMockData() {
        repository.deleteAll();

        // ★ Protected Satellite — our asset to protect
        save("ORBITGUARD-SAT-1", "PAYLOAD", 99001, true,
             51.6, 0.0001, 245.0, 90.0, 0.0, 15.22, "LARGE", "US", 550.0);

        // -- Debris objects designed to create realistic conjunction scenarios --
        
        // #1 COSMOS 2251 DEB (A) — from the 2009 Iridium-Cosmos collision
        save("COSMOS 2251 DEB A", "DEBRIS", 34127, false,
             74.0, 0.0015, 120.0, 45.0, 180.0, 15.05, "SMALL", "CIS", 520.0);

        // #2 COSMOS 2251 DEB (B)
        save("COSMOS 2251 DEB B", "DEBRIS", 34128, false,
             74.0, 0.0020, 125.0, 50.0, 200.0, 15.00, "SMALL", "CIS", 540.0);

        // #3 FENGYUN 1C DEB (A) — from the 2007 Chinese ASAT test
        save("FENGYUN 1C DEB A", "DEBRIS", 29430, false,
             99.0, 0.0010, 80.0, 120.0, 90.0, 14.95, "SMALL", "PRC", 560.0);

        // #4 FENGYUN 1C DEB (B)
        save("FENGYUN 1C DEB B", "DEBRIS", 29431, false,
             99.1, 0.0025, 85.0, 130.0, 110.0, 14.88, "SMALL", "PRC", 580.0);

        // #5 SL-16 R/B — Zenit upper stage
        save("SL-16 R/B", "ROCKET_BODY", 22285, false,
             71.0, 0.0005, 200.0, 70.0, 150.0, 15.10, "LARGE", "CIS", 530.0);

       // #6 IRIDIUM 33 DEB (A) — ★ CRITICAL CONJUNCTION ★
        // Same orbital plane as protected satellite, tiny phase offset for guaranteed close approach
        save("IRIDIUM 33 DEB A", "DEBRIS", 33774, false,
             51.6, 0.0001, 245.0, 90.0, 0.0009, 15.221, "SMALL", "US", 548.0);

        // #7 IRIDIUM 33 DEB (B)
        save("IRIDIUM 33 DEB B", "DEBRIS", 33775, false,
             86.4, 0.0012, 310.0, 60.0, 220.0, 14.92, "SMALL", "US", 570.0);

        // #8 DELTA 2 DEB — Delta II upper stage debris
        save("DELTA 2 DEB", "DEBRIS", 25000, false,
             28.5, 0.0018, 50.0, 160.0, 45.0, 14.80, "MEDIUM", "US", 600.0);

        // #9 CZ-4C DEB — Long March debris
        save("CZ-4C DEB", "DEBRIS", 37216, false,
             97.5, 0.0008, 170.0, 200.0, 300.0, 15.30, "SMALL", "PRC", 490.0);

        // #10 SL-8 R/B — Cosmos-3M upper stage
        save("SL-8 R/B", "ROCKET_BODY", 14820, false,
             82.9, 0.0030, 290.0, 110.0, 270.0, 14.70, "LARGE", "CIS", 620.0);

        // #11 ARIANE 5 DEB
        save("ARIANE 5 DEB", "DEBRIS", 28522, false,
             7.0, 0.0005, 30.0, 180.0, 330.0, 15.12, "MEDIUM", "FR", 510.0);

        // #12 BREEZE-M DEB — Briz-M upper stage debris
        save("BREEZE-M DEB", "DEBRIS", 28946, false,
             51.5, 0.0400, 240.0, 250.0, 60.0, 15.00, "MEDIUM", "CIS", 540.0);

       // #13 ATLAS 5 CENTAUR DEB — ★ HIGH-RISK CONJUNCTION ★
        // Same orbital plane as protected satellite, tiny opposite-sign phase offset
        save("ATLAS 5 CENTAUR DEB", "DEBRIS", 40258, false,
            51.6, 0.0001, 245.0, 90.0, 359.9991, 15.219, "MEDIUM", "US", 552.0);

        // #14 PEGASUS DEB
        save("PEGASUS DEB", "DEBRIS", 23106, false,
             82.0, 0.0035, 155.0, 280.0, 190.0, 15.18, "SMALL", "US", 500.0);

        // #15 MICROSAT-R DEB — from 2019 Indian ASAT test (Mission Shakti)
        save("MICROSAT-R DEB", "DEBRIS", 44128, false,
             96.5, 0.0022, 60.0, 300.0, 140.0, 15.08, "SMALL", "IND", 530.0);
    }

    private void save(String name, String type, int noradId, boolean isProtected,
                      double inclination, double eccentricity, double raan,
                      double argPericenter, double meanAnomaly, double meanMotion,
                      String rcsSize, String countryCode, double altitude) {
        TrackedObject obj = new TrackedObject();
        obj.setObjectName(name);
        obj.setObjectType(type);
        obj.setNoradCatId(noradId);
        obj.setIsProtected(isProtected);
        obj.setInclination(inclination);
        obj.setEccentricity(eccentricity);
        obj.setRaOfAscNode(raan);
        obj.setArgOfPericenter(argPericenter);
        obj.setMeanAnomaly(meanAnomaly);
        obj.setMeanMotion(meanMotion);
        obj.setRcsSize(rcsSize);
        obj.setCountryCode(countryCode);
        obj.setEpoch("2024-05-01T00:00:00Z");
        obj.setSemimajorAxis(6371.0 + altitude);
        obj.setPeriapsis(altitude - 5);
        obj.setApoapsis(altitude + 5);
        obj.setPeriod(1440.0 / meanMotion); // minutes
        repository.save(obj);
    }

    /**
     * Ingest TLE data from CelesTrak GP API (CCSDS OMM JSON format).
     * 
     * API: https://celestrak.org/NORAD/elements/gp.php?GROUP={group}&FORMAT=json
     * 
     * Note: This may fail if CelesTrak is unreachable or rate-limited.
     * Use ingestMockData() for offline demos.
     */
    public void ingestFromCelesTrak(String group) {
        String url = "https://celestrak.org/NORAD/elements/gp.php?GROUP=" + group + "&FORMAT=json";
        try {
            String json = restTemplate.getForObject(url, String.class);
            ObjectMapper mapper = new ObjectMapper();
            List<Map<String, Object>> list = mapper.readValue(json, new TypeReference<>() {});
            for (Map<String, Object> map : list) {
                TrackedObject obj = new TrackedObject();
                obj.setObjectName((String) map.get("OBJECT_NAME"));
                obj.setNoradCatId(((Number) map.get("NORAD_CAT_ID")).intValue());
                obj.setObjectType(map.containsKey("OBJECT_TYPE") ? (String) map.get("OBJECT_TYPE") : "UNKNOWN");
                obj.setIsProtected(false);
                obj.setEpoch((String) map.get("EPOCH"));
                obj.setMeanMotion(((Number) map.get("MEAN_MOTION")).doubleValue());
                obj.setEccentricity(((Number) map.get("ECCENTRICITY")).doubleValue());
                obj.setInclination(((Number) map.get("INCLINATION")).doubleValue());
                obj.setRaOfAscNode(((Number) map.get("RA_OF_ASC_NODE")).doubleValue());
                obj.setArgOfPericenter(((Number) map.get("ARG_OF_PERICENTER")).doubleValue());
                obj.setMeanAnomaly(((Number) map.get("MEAN_ANOMALY")).doubleValue());
                if (map.containsKey("BSTAR")) {
                    obj.setBstar(((Number) map.get("BSTAR")).doubleValue());
                }
                if (map.containsKey("SEMIMAJOR_AXIS")) {
                    obj.setSemimajorAxis(((Number) map.get("SEMIMAJOR_AXIS")).doubleValue());
                }
                if (map.containsKey("PERIOD")) {
                    obj.setPeriod(((Number) map.get("PERIOD")).doubleValue());
                }
                if (map.containsKey("APOAPSIS")) {
                    obj.setApoapsis(((Number) map.get("APOAPSIS")).doubleValue());
                }
                if (map.containsKey("PERIAPSIS")) {
                    obj.setPeriapsis(((Number) map.get("PERIAPSIS")).doubleValue());
                }
                obj.setRcsSize(map.containsKey("RCS_SIZE") ? (String) map.get("RCS_SIZE") : "SMALL");
                obj.setCountryCode(map.containsKey("COUNTRY_CODE") ? (String) map.get("COUNTRY_CODE") : "");
                repository.save(obj);
            }
        } catch (Exception e) {
            System.err.println("Failed to fetch from CelesTrak: " + e.getMessage());
            System.err.println("Use POST /api/ingest/mock for offline demo mode.");
        }
    }
}
