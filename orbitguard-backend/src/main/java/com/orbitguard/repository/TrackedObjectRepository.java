package com.orbitguard.repository;

import com.orbitguard.model.TrackedObject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrackedObjectRepository extends JpaRepository<TrackedObject, Long> {
    List<TrackedObject> findByIsProtected(boolean isProtected);
    List<TrackedObject> findByObjectType(String objectType);
}
