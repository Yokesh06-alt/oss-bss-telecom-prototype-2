package com.telecom.ossbss.repository;

import com.telecom.ossbss.entity.NetworkDevice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface NetworkDeviceRepository extends JpaRepository<NetworkDevice, Long> {
    Optional<NetworkDevice> findByDeviceCode(String deviceCode);
    Optional<NetworkDevice> findByIpAddress(String ipAddress);
    List<NetworkDevice> findByStatus(String status);
    long countByStatus(String status);
}
