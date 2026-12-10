package com.telecom.ossbss.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * BSS Entity: ServicePlan (Product Catalog)
 * Defines broadband speed offerings, pricing, and upload/download bandwidth tiers.
 */
@Entity
@Table(name = "service_plans")
public class ServicePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "plan_code", nullable = false, unique = true, length = 32)
    private String planCode;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "speed_mbps", nullable = false)
    private Integer speedMbps;

    @Column(name = "upload_speed_mbps", nullable = false)
    private Integer uploadSpeedMbps;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    @Column(name = "billing_cycle", nullable = false, length = 32)
    private String billingCycle = "MONTHLY"; // MONTHLY, QUARTERLY, ANNUALLY

    @Column(length = 255)
    private String description;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE"; // ACTIVE, DEPRECATED

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public ServicePlan() {}

    public ServicePlan(String planCode, String name, Integer speedMbps, Integer uploadSpeedMbps, BigDecimal price, String billingCycle, String description, String status) {
        this.planCode = planCode;
        this.name = name;
        this.speedMbps = speedMbps;
        this.uploadSpeedMbps = uploadSpeedMbps;
        this.price = price;
        this.billingCycle = billingCycle;
        this.description = description;
        this.status = status;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getPlanCode() { return planCode; }
    public void setPlanCode(String planCode) { this.planCode = planCode; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public Integer getSpeedMbps() { return speedMbps; }
    public void setSpeedMbps(Integer speedMbps) { this.speedMbps = speedMbps; }

    public Integer getUploadSpeedMbps() { return uploadSpeedMbps; }
    public void setUploadSpeedMbps(Integer uploadSpeedMbps) { this.uploadSpeedMbps = uploadSpeedMbps; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getBillingCycle() { return billingCycle; }
    public void setBillingCycle(String billingCycle) { this.billingCycle = billingCycle; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
