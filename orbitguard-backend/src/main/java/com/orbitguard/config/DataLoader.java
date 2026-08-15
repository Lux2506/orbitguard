package com.orbitguard.config;

import com.orbitguard.service.ConjunctionScreeningService;
import com.orbitguard.service.TleIngestService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataLoader implements CommandLineRunner {

    private final TleIngestService tleIngestService;
    private final ConjunctionScreeningService conjunctionScreeningService;

    public DataLoader(TleIngestService tleIngestService, ConjunctionScreeningService conjunctionScreeningService) {
        this.tleIngestService = tleIngestService;
        this.conjunctionScreeningService = conjunctionScreeningService;
    }

    @Override
    public void run(String... args) throws Exception {
        tleIngestService.ingestMockData();
        conjunctionScreeningService.screenAll(72);
    }
}
