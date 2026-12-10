package com.telecom.ossbss.adapter.opennms;

import com.telecom.ossbss.entity.NetworkDevice;
import java.util.List;

public interface INetworkMonitoringAdapter {
    String getMonitoringSource();
    boolean pingDevice(NetworkDevice device);
    int checkLatencyMs(NetworkDevice device);
}
