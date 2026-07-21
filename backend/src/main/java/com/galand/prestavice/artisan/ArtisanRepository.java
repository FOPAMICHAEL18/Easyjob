package com.galand.prestavice.artisan;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ArtisanRepository extends JpaRepository<Artisan, Integer> {

    @Query("SELECT a FROM Artisan a")
    Page<Artisan> findAllPaged(Pageable pageable);

    @Query("SELECT a FROM Artisan a WHERE a.certified = true")
    List<Artisan> findAllCertified();

    @Query("""
            SELECT a FROM Artisan a
            WHERE a.town.id = :townId
            AND a.profession.id = :professionId
            ORDER BY a.certified DESC
            """)
    Page<Artisan> findByTownAndProfession(
            @Param("townId") Integer townId,
            @Param("professionId") Integer professionId,
            Pageable pageable
    );

    @Query("SELECT a FROM Artisan a WHERE a.profession.id = :professionId ORDER BY a.certified DESC")
    Page<Artisan> findByProfession(@Param("professionId") Integer professionId, Pageable pageable);

    // Matching proactif urgence (§4.4) : artisans certifiés, dispo urgence 24/7,
    // de la même ville + profession. Le tri par Trust Score se fait côté service
    // (le Trust n'est pas une colonne persistée, cf. AvisService.computeTrust).
    @Query("""
            SELECT a FROM Artisan a
            WHERE a.town.id = :townId
            AND a.profession.id = :professionId
            AND a.urgent247 = true
            """)
    List<Artisan> findByTownAndProfessionUrgent247(
            @Param("townId") Integer townId,
            @Param("professionId") Integer professionId
    );

    @Query("SELECT a FROM Artisan a WHERE a.town.id = :townId ORDER BY a.certified DESC")
    Page<Artisan> findByTown(@Param("townId") Integer townId, Pageable pageable);

    @Query("""
            SELECT a FROM Artisan a
            WHERE (:townId IS NULL OR a.town.id = :townId)
            AND (:professionId IS NULL OR a.profession.id = :professionId)
            AND (:quartier IS NULL OR LOWER(a.quartier) LIKE LOWER(CONCAT('%', :quartier, '%')))
            ORDER BY a.certified DESC
            """)
    Page<Artisan> searchByFilters(
            @Param("townId") Integer townId,
            @Param("professionId") Integer professionId,
            @Param("quartier") String quartier,
            Pageable pageable
    );

    Optional<Artisan> findByUserId(Integer userId);

    // Candidats pour la recherche géolocalisée : seuls les artisans ayant
    // renseigné un pin GPS sont éligibles. Le filtrage par rayon et le tri
    // par distance se font ensuite en mémoire (cf. GeoUtils) — dataset de
    // taille marketplace, pas besoin de fonctions spatiales SQL.
    @Query("""
            SELECT a FROM Artisan a
            WHERE a.latitude IS NOT NULL AND a.longitude IS NOT NULL
            """)
    List<Artisan> findAllWithCoordinates();

    @Query("""
            SELECT a FROM Artisan a
            WHERE a.latitude IS NOT NULL AND a.longitude IS NOT NULL
            AND a.profession.id = :professionId
            """)
    List<Artisan> findByProfessionWithCoordinates(@Param("professionId") Integer professionId);
}
