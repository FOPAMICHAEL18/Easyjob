package com.galand.prestavice.user;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.galand.prestavice.avis.Avis;
import com.galand.prestavice.request.Request;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

/**
 * Entité utilisateur. Implémente UserDetails pour s'intégrer directement
 * à Spring Security (authentification par JWT) sans classe wrapper superflue.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "users")
public class User implements UserDetails {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    @Column(nullable = false)
    private String firstname;

    @Column(nullable = false)
    private String lastname;

    @Column(unique = true, nullable = false)
    private String phone;

    @Column(unique = true)
    private String email;

    @JsonIgnore
    @Column(nullable = false)
    private String password;

    private String picture;

    @Enumerated(EnumType.STRING)
    private UserRole userRole;

    // Onboarding obligatoire (quiz sécurité/règles) — cf. easyjob-fonctionnalites.md
    @Builder.Default
    private boolean quizPassed = false;

    @Builder.Default
    private boolean active = true;

    @OneToMany(mappedBy = "user")
    private List<Avis> avis;

    @OneToMany(mappedBy = "user")
    private List<Request> requests;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDate createdAt;

    @UpdateTimestamp
    private LocalDate updatedAt;

    // ---- Spring Security UserDetails ----

    @Override
    @JsonIgnore
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority(userRole != null ? userRole.name() : UserRole.ROLE_USER.name()));
    }

    @Override
    @JsonIgnore
    public String getUsername() {
        // Le login se fait par email OU téléphone ; on utilise l'email comme identifiant
        // principal Spring Security (unique, requis en inscription).
        return email;
    }

    @Override
    @JsonIgnore
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore
    public boolean isAccountNonLocked() {
        return active;
    }

    @Override
    @JsonIgnore
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    @JsonIgnore
    public boolean isEnabled() {
        return active;
    }
}
