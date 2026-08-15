package com.orbitguard.service;

import com.orbitguard.model.ConjunctionEvent;
import com.orbitguard.model.TrackedObject;
import com.orbitguard.repository.ConjunctionEventRepository;
import com.orbitguard.repository.TrackedObjectRepository;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
public class ConjunctionScreeningService {

    private final TrackedObjectRepository objectRepository;
    private final ConjunctionEventRepository eventRepository;
    private final PropagationService propagationService;
    private final CollisionProbabilityService collisionProbabilityService;
    private final SimpMessagingTemplate messagingTemplate;

    public ConjunctionScreeningService(TrackedObjectRepository objectRepository, 
                                       ConjunctionEventRepository eventRepository,
                                       PropagationService propagationService,
                                       CollisionProbabilityService collisionProbabilityService,
                                       SimpMessagingTemplate messagingTemplate) {
        this.objectRepository = objectRepository;
        this.eventRepository = eventRepository;
        this.propagationService = propagationService;
        this.collisionProbabilityService = collisionProbabilityService;
        this.messagingTemplate = messagingTemplate;
    }

    public List<ConjunctionEvent> screenAll(int windowHours) {
        List<ConjunctionEvent> events = new ArrayList<>();
        List<TrackedObject> protectedObjects = objectRepository.findByIsProtected(true);
        List<TrackedObject> debrisObjects = objectRepository.findByIsProtected(false);

        for (TrackedObject pObj : protectedObjects) {
            for (TrackedObject dObj : debrisObjects) {
                double minDistance = Double.MAX_VALUE;
                double minT = 0;
                
                // Screen over windowHours at 60s intervals
                for (double t = 0; t <= windowHours * 60; t += 1.0) {
                    double[] pos1 = propagationService.propagate(pObj, t);
                    double[] pos2 = propagationService.propagate(dObj, t);

                    double dist = Math.sqrt(Math.pow(pos1[0] - pos2[0], 2) +
                                            Math.pow(pos1[1] - pos2[1], 2) +
                                            Math.pow(pos1[2] - pos2[2], 2));

                    if (dist < minDistance) {
                        minDistance = dist;
                        minT = t;
                    }
                }

                if (minDistance < 5.0) {
                    // Refine TCA
                    double[] pos1 = propagationService.propagate(pObj, minT);
                    double[] pos2 = propagationService.propagate(dObj, minT);
                    double[] vel1 = propagationService.propagateVelocity(pObj, minT);
                    double[] vel2 = propagationService.propagateVelocity(dObj, minT);

                    double[] dr = {pos1[0]-pos2[0], pos1[1]-pos2[1], pos1[2]-pos2[2]};
                    double[] dv = {vel1[0]-vel2[0], vel1[1]-vel2[1], vel1[2]-vel2[2]};

                    double dv2 = dv[0]*dv[0] + dv[1]*dv[1] + dv[2]*dv[2];
                    double drdv = dr[0]*dv[0] + dr[1]*dv[1] + dr[2]*dv[2];
                    double dt_tca = -(drdv) / dv2;

                    double[] missVector = {
                        dr[0] + dv[0] * dt_tca,
                        dr[1] + dv[1] * dt_tca,
                        dr[2] + dv[2] * dt_tca
                    };
                    
                    double missDistance = Math.sqrt(missVector[0]*missVector[0] + 
                                                    missVector[1]*missVector[1] + 
                                                    missVector[2]*missVector[2]);
                    double relativeVelocity = Math.sqrt(dv2);
                    
                    double pc = collisionProbabilityService.computePc(missDistance, relativeVelocity, 
                                                                      pObj.getRcsSize(), dObj.getRcsSize());
                    
                    String riskLevel = "LOW";
                    if(pc > 1e-4) riskLevel = "CRITICAL";
                    else if(pc > 1e-5) riskLevel = "HIGH";
                    else if(pc > 1e-7) riskLevel = "MEDIUM";

                    ConjunctionEvent event = new ConjunctionEvent();
                    event.setProtectedObjectId(pObj.getId());
                    event.setDebrisObjectId(dObj.getId());
                    event.setProtectedObjectName(pObj.getObjectName());
                    event.setDebrisObjectName(dObj.getObjectName());
                    event.setTca(Instant.now().plusSeconds((long)(minT * 60 + dt_tca)).toString());
                    event.setMissDistance(missDistance);
                    event.setRelativeVelocity(relativeVelocity);
                    event.setCollisionProbability(pc);
                    event.setRiskLevel(riskLevel);
                    event.setStatus("ACTIVE");
                    event.setCreatedAt(Instant.now().toString());

                    eventRepository.save(event);
                    events.add(event);
                    
                    messagingTemplate.convertAndSend("/topic/conjunctions", event);
                }
            }
        }
        return events;
    }
}
