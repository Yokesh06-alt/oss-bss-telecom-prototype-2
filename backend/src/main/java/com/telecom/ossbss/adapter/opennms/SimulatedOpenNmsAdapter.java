package com.telecom.ossbss.adapter.opennms;

import com.telecom.ossbss.entity.NetworkDevice;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import java.util.Random;

/**
 * Simulated OpenNMS Adapter
 * Emulates ICMP ping polling and SNMP telemetry metrics.
 */
@Component
@ConditionalOnProperty(name = "telecom.monitoring.mode", havingValue = "simulated", matchIfMissing = true)
public class SimulatedOpenNmsAdapter implements INetworkMonitoringAdapter {

    private static final Logger log = LoggerFactory.getLogger(SimulatedOpenNmsAdapter.class);
    private final Random random = new Random();

    @Override
    public String getMonitoringSource() {
        return "SIMULATED_OPENNMS";
    }

    @Override
    public boolean pingDevice(NetworkDevice device) {
        // If device status was explicitly set to OFFLINE, ping fails
        if ("OFFLINE".equalsIgnoreCase(device.getStatus())) {
            return false;
        }
        return true;
    }

    @Override
    public int checkLatencyMs(NetworkDevice device) {
        if (!pingDevice(device)) {
            return 0;
        }
        // Realistic latency variation between 3ms and 15ms
        return 3 + random.nextInt(12);
    }
}
