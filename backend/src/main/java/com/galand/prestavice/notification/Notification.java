package com.galand.prestavice.notification;

import com.galand.prestavice.user.User;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    // whatsapp | checkCircle | star | alert (correspond aux icônes frontend)
    private String icon;

    @Builder.Default
    private boolean unread = true;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
