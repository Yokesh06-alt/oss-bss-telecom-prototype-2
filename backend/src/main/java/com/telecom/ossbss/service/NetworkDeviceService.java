package com.telecom.ossbss.service;

import com.telecom.ossbss.adapter.kafka.DeviceEvent;
import com.telecom.ossbss.adapter.kafka.TelecomEventPublisher;
import com.telecom.ossbss.adapter.opennms.INetworkMonitoringAdapter;
import com.telecom.ossbss.entity.NetworkDevice;
import com.telecom.ossbss.exception.ResourceNotFoundException;
import com.telecom.ossbss.repository.NetworkDeviceRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class NetworkDeviceService {

    private static final Logger log = LoggerFactory.getLogger(NetworkDeviceService.class);

    private final NetworkDeviceRepository deviceRepository;
    private final INetworkMonitoringAdapter monitoringAdapter;
    private final TelecomEventPublisher eventPublisher;

    public NetworkDeviceService(
            NetworkDeviceRepository deviceRepository,
            INetworkMonitoringAdapter monitoringAdapter,
            TelecomEventPublisher eventPublisher) {
        this.deviceRepository = deviceRepository;
        this.monitoringAdapter = monitoringAdapter;
        this.eventPublisher = eventPublisher;
    }

    public List<NetworkDevice> getAllDevices() {
        return deviceRepository.findAll();
    }

    public NetworkDevice getDeviceById(Long id) {
        return deviceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Network device not found with id: " + id));
    }

    public NetworkDevice createDevice(NetworkDevice device) {
        return deviceRepository.save(device);
    }

    public NetworkDevice simulateFailure(Long id) {
        NetworkDevice device = getDeviceById(id);
        device.setStatus("OFFLINE");
        device.setResponseTimeMs(0);
        device.setLastPingTime(LocalDateTime.now());
        device = deviceRepository.save(device);

        log.warn("[NMS POLLEngine] Device failure simulated: {} ({})", device.getDeviceName(), device.getIpAddress());

        // Dispatch Kafka event
        DeviceEvent event = new DeviceEvent(
                device.getId(),
                device.getDeviceCode(),
                device.getDeviceName(),
                device.getIpAddress(),
                "DEVICE_DOWN",
                "CRITICAL",
                "Device " + device.getDeviceName() + " (" + device.getIpAddress() + ") unreachable via ICMP/SNMP. Heartbeat lost."
        );
        eventPublisher.publishDeviceEvent(event);

        return device;
    }

    public NetworkDevice simulateRecovery(Long id) {
        NetworkDevice device = getDeviceById(id);
        device.setStatus("ONLINE");
        device.setResponseTimeMs(monitoringAdapter.checkLatencyMs(device));
        device.setLastPingTime(LocalDateTime.now());
        device = deviceRepository.save(device);

        log.info("[NMS POLLEngine] Device recovery simulated: {} ({})", device.getDeviceName(), device.getIpAddress());

        // Dispatch Kafka event
        DeviceEvent event = new DeviceEvent(
                device.getId(),
                device.getDeviceCode(),
                device.getDeviceName(),
                device.getIpAddress(),
                "DEVICE_UP",
                "INFO",
                "Device " + device.getDeviceName() + " restored to normal operation. Response time: " + device.getResponseTimeMs() + "ms."
        );
        eventPublisher.publishDeviceEvent(event);

        return device;
    }

    /**
     * Periodic network health telemetry polling (Simulating OpenNMS daemon)
     */
    @Scheduled(fixedRate = 15000)
    public void pollNetworkDevices() {
        List<NetworkDevice> devices = deviceRepository.findAll();
        for (NetworkDevice dev : devices) {
            if ("ONLINE".equalsIgnoreCase(dev.getStatus())) {
                dev.setResponseTimeMs(monitoringAdapter.checkLatencyMs(dev));
                dev.setLastPingTime(LocalDateTime.now());
                deviceRepository.save(dev);
            }
        }
    }
}
