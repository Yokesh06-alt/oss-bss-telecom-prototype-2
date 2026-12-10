package com.telecom.ossbss.controller;

import com.telecom.ossbss.entity.NetworkDevice;
import com.telecom.ossbss.service.NetworkDeviceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/devices")
public class NetworkDeviceController {

    private final NetworkDeviceService deviceService;

    public NetworkDeviceController(NetworkDeviceService deviceService) {
        this.deviceService = deviceService;
    }

    @GetMapping
    public ResponseEntity<List<NetworkDevice>> getAllDevices() {
        return ResponseEntity.ok(deviceService.getAllDevices());
    }

    @GetMapping("/{id}")
    public ResponseEntity<NetworkDevice> getDeviceById(@PathVariable Long id) {
        return ResponseEntity.ok(deviceService.getDeviceById(id));
    }

    @PostMapping
    public ResponseEntity<NetworkDevice> createDevice(@RequestBody NetworkDevice device) {
        return new ResponseEntity<>(deviceService.createDevice(device), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/simulate-failure")
    public ResponseEntity<NetworkDevice> simulateFailure(@PathVariable Long id) {
        return ResponseEntity.ok(deviceService.simulateFailure(id));
    }

    @PostMapping("/{id}/simulate-recovery")
    public ResponseEntity<NetworkDevice> simulateRecovery(@PathVariable Long id) {
        return ResponseEntity.ok(deviceService.simulateRecovery(id));
    }
}
