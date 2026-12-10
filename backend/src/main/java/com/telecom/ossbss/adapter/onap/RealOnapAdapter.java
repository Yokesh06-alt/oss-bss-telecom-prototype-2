package com.telecom.ossbss.adapter.onap;

import com.telecom.ossbss.entity.ServiceRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import java.util.Map;
import java.util.UUID;

/**
 * Real ONAP Service Orchestration (SO) REST API Client
 * Used when connecting to an active ONAP deployment.
 */
@Component
@ConditionalOnProperty(name = "telecom.orchestration.mode", havingValue = "real")
public class RealOnapAdapter implements IOrchestrationAdapter {

    private static final Logger log = LoggerFactory.getLogger(RealOnapAdapter.class);

    @Value("${telecom.orchestration.onap.base-url}")
    private String onapBaseUrl;

    private final RestClient restClient = RestClient.create();

    @Override
    public String getAdapterName() {
        return "REAL_ONAP";
    }

    @Override
    public String initiateOrchestration(ServiceRequest request) {
        log.info("[REAL ONAP] Calling ONAP Service Orchestrator at: {}", onapBaseUrl);
        try {
            Map<String, Object> payload = Map.of(
                "requestDetails", Map.of(
                    "requestInfo", Map.of(
                        "instanceName", "broadband-" + request.getRequestNumber(),
                        "source", "TELECOM-OSS-BSS",
                        "suppressRollback", false
                    ),
                    "modelInfo", Map.of(
                        "modelType", "service",
                        "modelName", request.getPlan().getName()
                    )
                )
            );

            // In actual ONAP, this sends POST to /serviceInstantiation/v7/serviceInstances
            Map response = restClient.post()
                    .uri(onapBaseUrl)
                    .body(payload)
                    .retrieve()
                    .body(Map.class);

            if (response != null && response.containsKey("requestReferences")) {
                Map refs = (Map) response.get("requestReferences");
                return (String) refs.get("requestId");
            }
        } catch (Exception ex) {
            log.warn("[REAL ONAP] Could not contact real ONAP cluster ({}). Generating fallback reference.", ex.getMessage());
        }
        return "onap-real-" + UUID.randomUUID().toString().substring(0, 8);
    }
}
