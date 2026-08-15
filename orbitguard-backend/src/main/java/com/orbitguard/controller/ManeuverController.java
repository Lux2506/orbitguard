package com.orbitguard.controller;

import com.orbitguard.model.ManeuverPlan;
import com.orbitguard.repository.ManeuverPlanRepository;
import com.orbitguard.service.ManeuverService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maneuvers")
@CrossOrigin(originPatterns = "*")
public class ManeuverController {

    private final ManeuverPlanRepository repository;
    private final ManeuverService maneuverService;

    public ManeuverController(ManeuverPlanRepository repository, ManeuverService maneuverService) {
        this.repository = repository;
        this.maneuverService = maneuverService;
    }

    @GetMapping
    public List<ManeuverPlan> findAll() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ManeuverPlan findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow();
    }

    @PostMapping("/plan/{conjunctionId}")
    public ManeuverPlan planManeuver(@PathVariable Long conjunctionId) {
        return maneuverService.planManeuver(conjunctionId);
    }

    @PostMapping("/{id}/approve")
    public ManeuverPlan approve(@PathVariable Long id) {
        ManeuverPlan plan = repository.findById(id).orElseThrow();
        plan.setStatus("APPROVED");
        return repository.save(plan);
    }
}
