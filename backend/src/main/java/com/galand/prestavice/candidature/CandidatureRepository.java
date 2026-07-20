package com.galand.prestavice.candidature;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CandidatureRepository extends JpaRepository<Candidature, Integer> {

    @Query("SELECT c FROM Candidature c WHERE c.request.id = :requestId ORDER BY c.createdAt ASC")
    List<Candidature> findByRequest(@Param("requestId") Integer requestId);

    @Query("SELECT c FROM Candidature c WHERE c.artisan.id = :artisanId ORDER BY c.createdAt DESC")
    Page<Candidature> findByArtisan(@Param("artisanId") Integer artisanId, Pageable pageable);

    boolean existsByRequestIdAndArtisanId(Integer requestId, Integer artisanId);

    // Utilisé pour calculer le temps de réponse moyen d'un artisan (badge "rapide", cf. §2.10)
    List<Candidature> findByArtisanId(Integer artisanId);
}
