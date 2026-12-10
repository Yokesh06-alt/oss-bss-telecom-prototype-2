package com.telecom.ossbss.adapter.onap;

import com.telecom.ossbss.entity.ServiceRequest;

public interface IOrchestrationAdapter {
    String getAdapterName();
    String initiateOrchestration(ServiceRequest request);
}
