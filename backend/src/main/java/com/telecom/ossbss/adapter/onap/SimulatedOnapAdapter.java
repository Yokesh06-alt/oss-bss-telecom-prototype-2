package com.telecom.ossbss.adapter.onap;

import com.telecom.ossbss.entity.ServiceRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import java.util.UUID;

/**
 * Simulated ONAP Adapter
 * Emulates the Open Network Automation Platform (ONAP) Service Orchestrator (SO).
 * Generates an ONAP SO Request ID and simulates the execution steps.
 */
@Component
@ConditionalOnProperty(name = "telecom.orchestration.mode", havingValue = "simulated", matchIfMissing = true)
public class SimulatedOnapAdapter implements IOrchestrationAdapter {

    private static final Logger log = LoggerFactory.getLogger(SimulatedOnapAdapter.class);

    @Override
    public String getAdapterName() {
        return "SIMULATED_ONAP";
    }

    @Override
    public String initiateOrchestration(ServiceRequest request) {
        String onapRequestId = "onap-so-" + UUID.randomUUID().toString().substring(0, 8);
        log.info("[SIMULATED ONAP] Dispatched orchestration for request {} -> Assigned ONAP Request ID: {}", 
                request.getRequestNumber(), onapRequestId);
        return onapRequestId;
    }
}
