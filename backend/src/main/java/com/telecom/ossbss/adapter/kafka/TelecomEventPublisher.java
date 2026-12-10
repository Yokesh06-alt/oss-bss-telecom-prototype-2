package com.telecom.ossbss.adapter.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Event Publisher with Dual Mode Support:
 * 1. Apache Kafka broker (when enabled & accessible)
 * 2. In-Memory Spring Event Bus fallback (for zero-dependency running)
 */
@Component
public class TelecomEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(TelecomEventPublisher.class);

    @Value("${telecom.kafka.enabled:false}")
    private boolean kafkaEnabled;

    @Value("${telecom.kafka.topics.device-events:telecom-device-events}")
    private String deviceEventsTopic;

    private final ApplicationEventPublisher applicationEventPublisher;
    private final KafkaTemplate<String, Object> kafkaTemplate;

    public TelecomEventPublisher(
            ApplicationEventPublisher applicationEventPublisher,
            @Autowired(required = false) KafkaTemplate<String, Object> kafkaTemplate) {
        this.applicationEventPublisher = applicationEventPublisher;
        this.kafkaTemplate = kafkaTemplate;
    }

    public void publishDeviceEvent(DeviceEvent event) {
        log.info("[EVENT BUS] Dispatched Device Event: {} on {} (Severity: {})", 
                event.getEventType(), event.getDeviceCode(), event.getSeverity());

        // Always publish to in-memory bus for local subscribers
        applicationEventPublisher.publishEvent(event);

        // Also publish to Kafka broker if enabled
        if (kafkaEnabled && kafkaTemplate != null) {
            try {
                kafkaTemplate.send(deviceEventsTopic, event.getDeviceCode(), event);
                log.info("[KAFKA] Successfully sent event to topic '{}'", deviceEventsTopic);
            } catch (Exception ex) {
                log.warn("[KAFKA] Could not publish to Kafka topic ({}). Event handled in-memory.", ex.getMessage());
            }
        }
    }
}
