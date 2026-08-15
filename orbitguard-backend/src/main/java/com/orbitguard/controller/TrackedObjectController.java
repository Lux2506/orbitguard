package com.orbitguard.controller;

import com.orbitguard.model.TrackedObject;
import com.orbitguard.repository.TrackedObjectRepository;
import com.orbitguard.service.PropagationService;
import com.orbitguard.service.TleIngestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(originPatterns = "*")
public class TrackedObjectController {

    private final TrackedObjectRepository repository;
    private final PropagationService propagationService;
    private final TleIngestService tleIngestService;

    public TrackedObjectController(TrackedObjectRepository repository, 
                                   PropagationService propagationService,
                                   TleIngestService tleIngestService) {
        this.repository = repository;
        this.propagationService = propagationService;
        this.tleIngestService = tleIngestService;
    }

    @GetMapping("/objects")
    public List<TrackedObject> findAll() {
        return repository.findAll();
    }

    @GetMapping("/objects/{id}")
    public TrackedObject findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow();
    }

    @GetMapping("/objects/{id}/trajectory")
    public List<double[]> getTrajectory(@PathVariable Long id, 
                                        @RequestParam(defaultValue = "24") double hours, 
                                        @RequestParam(defaultValue = "5") double stepMinutes) {
        TrackedObject obj = repository.findById(id).orElseThrow();
        return propagationService.generateTrajectory(obj, hours * 60, stepMinutes);
    }

    @PostMapping("/ingest/mock")
    public void ingestMock() {
        tleIngestService.ingestMockData();
    }

    @PostMapping("/ingest/celestrak")
    public void ingestCelestrak(@RequestParam String group) {
        tleIngestService.ingestFromCelesTrak(group);
    }
}
