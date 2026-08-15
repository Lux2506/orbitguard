package com.orbitguard.controller;

import com.orbitguard.model.ConjunctionEvent;
import com.orbitguard.repository.ConjunctionEventRepository;
import com.orbitguard.service.ConjunctionScreeningService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conjunctions")
@CrossOrigin(originPatterns = "*")
public class ConjunctionController {

    private final ConjunctionEventRepository repository;
    private final ConjunctionScreeningService screeningService;

    public ConjunctionController(ConjunctionEventRepository repository, ConjunctionScreeningService screeningService) {
        this.repository = repository;
        this.screeningService = screeningService;
    }

    @GetMapping
    public List<ConjunctionEvent> findAll() {
        return repository.findAll();
    }

    @GetMapping("/{id}")
    public ConjunctionEvent findById(@PathVariable Long id) {
        return repository.findById(id).orElseThrow();
    }

    @PostMapping("/screen")
    public List<ConjunctionEvent> screenAll(@RequestParam(defaultValue = "72") int windowHours) {
        return screeningService.screenAll(windowHours);
    }
}
