package com.telecom.ossbss.adapter.kafka;

import com.telecom.ossbss.service.AlarmService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.event.EventListener;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * Event consumer listening to both:
 * 1. Spring Application Event bus (Local In-Memory)
 * 2. Kafka Topic 'telecom-device-events' (when Kafka broker is configured)
 */
@Component
public class TelecomEventListener {

    private static final Logger log = LoggerFactory.getLogger(TelecomEventListener.class);

    private final AlarmService alarmService;

    public TelecomEventListener(AlarmService alarmService) {
        this.alarmService = alarmService;
    }

    // In-Memory listener for reliable zero-dependency runs
    @EventListener
    public void onLocalDeviceEvent(DeviceEvent event) {
        log.info("[LOCAL EVENT LISTENER] Received event for device: {}", event.getDeviceCode());
        alarmService.handleDeviceEvent(event);
    }

    // Kafka listener: activated when Kafka container/broker is active
    @KafkaListener(
        topics = "${telecom.kafka.topics.device-events:telecom-device-events}",
        groupId = "telecom-alarm-engine",
        autoStartup = "${telecom.kafka.enabled:false}"
    )
    public void onKafkaDeviceEvent(DeviceEvent event) {
        log.info("[KAFKA LISTENER] Received event from Kafka broker: {}", event.getDeviceCode());
        alarmService.handleDeviceEvent(event);
    }
}
