package com.galand.prestavice.profession;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Entity
@Table(name = "professions")
public class Profession {
    @Id @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;

    private String name;

    // Identifiant stable utilisé par le frontend (ex: "plomberie") — évite de
    // dépendre des ids auto-incrémentés pour le mapping catégories <-> icônes.
    @Column(unique = true)
    private String slug;

    private String icon;

    private String priceRange;
}
