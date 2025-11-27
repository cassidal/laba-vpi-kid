package ru.kid.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "brs_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BRSRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id")
    private Task task;

    @Column(name = "date")
    @Builder.Default
    private LocalDateTime date = LocalDateTime.now();

    @Column(name = "points")
    private Integer points;

    @Column(name = "reason")
    private String reason;
}

