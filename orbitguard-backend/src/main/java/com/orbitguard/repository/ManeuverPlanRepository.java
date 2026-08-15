package com.orbitguard.repository;

import com.orbitguard.model.ManeuverPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ManeuverPlanRepository extends JpaRepository<ManeuverPlan, Long> {
    List<ManeuverPlan> findByConjunctionEventId(Long conjunctionEventId);
}
