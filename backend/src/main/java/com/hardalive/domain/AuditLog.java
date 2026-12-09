package com.hardalive.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "audit_logs", indexes = @Index(name = "idx_audit_created", columnList = "createdAt"))
@Getter
@Setter
@NoArgsConstructor
public class AuditLog extends BaseEntity {

    @Column(nullable = false, length = 120)
    private String action;

    @Column(length = 160)
    private String actor;

    @Column(length = 60)
    private String entityType;

    private Long entityId;

    @Column(length = 60)
    private String ip;

    public AuditLog(String action, String actor, String entityType, Long entityId, String ip) {
        this.action = action;
        this.actor = actor;
        this.entityType = entityType;
        this.entityId = entityId;
        this.ip = ip;
    }
}
