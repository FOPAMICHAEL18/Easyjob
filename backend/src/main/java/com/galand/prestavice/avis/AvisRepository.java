package com.galand.prestavice.avis;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AvisRepository extends JpaRepository<Avis, Integer> {

    @Query("SELECT a FROM Avis a WHERE a.artisan.id = :artisanId ORDER BY a.createdAt DESC")
    List<Avis> findByArtisan(@Param("artisanId") Integer artisanId);

    @Query("SELECT a FROM Avis a WHERE a.user.id = :userId ORDER BY a.createdAt DESC")
    List<Avis> findByUser(@Param("userId") Integer userId);

    boolean existsByRequestId(Integer requestId);
}
