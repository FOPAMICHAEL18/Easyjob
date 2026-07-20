package com.galand.prestavice.favori;

import com.galand.prestavice.artisan.Artisan;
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
@Table(name = "favoris", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "artisan_id"}))
public class Favori {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "artisan_id")
    private Artisan artisan;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
