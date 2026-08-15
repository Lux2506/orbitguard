package com.orbitguard.repository;

import com.orbitguard.model.ConjunctionEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ConjunctionEventRepository extends JpaRepository<ConjunctionEvent, Long> {
    List<ConjunctionEvent> findByStatusOrderByCollisionProbabilityDesc(String status);
    List<ConjunctionEvent> findByProtectedObjectId(Long protectedObjectId);
}
