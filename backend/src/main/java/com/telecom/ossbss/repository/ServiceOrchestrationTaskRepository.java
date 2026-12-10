package com.telecom.ossbss.repository;

import com.telecom.ossbss.entity.ServiceOrchestrationTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface ServiceOrchestrationTaskRepository extends JpaRepository<ServiceOrchestrationTask, Long> {
    Optional<ServiceOrchestrationTask> findByServiceRequestId(Long serviceRequestId);
    Optional<ServiceOrchestrationTask> findByOnapRequestId(String onapRequestId);
}
