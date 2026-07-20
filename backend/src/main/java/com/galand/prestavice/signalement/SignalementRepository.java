package com.galand.prestavice.signalement;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SignalementRepository extends JpaRepository<Signalement, Integer> {

    @Query("SELECT s FROM Signalement s ORDER BY s.createdAt DESC")
    List<Signalement> findAllOrdered();

    @Query("SELECT s FROM Signalement s WHERE s.reportedArtisan.id = :artisanId ORDER BY s.createdAt DESC")
    List<Signalement> findByReportedArtisan(@Param("artisanId") Integer artisanId);

    @Query("SELECT s FROM Signalement s WHERE s.reportedUser.id = :userId ORDER BY s.createdAt DESC")
    List<Signalement> findByReportedUser(@Param("userId") Integer userId);

    @Query("""
            SELECT COUNT(s) FROM Signalement s
            WHERE s.reportedArtisan.id = :artisanId AND s.status = 'ACTION_TAKEN'
            """)
    long countValidatedByArtisan(@Param("artisanId") Integer artisanId);
}
