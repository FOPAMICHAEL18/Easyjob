package com.galand.prestavice.request;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

@Repository
public interface RequestRepository extends JpaRepository<Request, Integer> {

    // Règle anti-abus urgence (§4.3) : compte les demandes URGENT d'un client depuis une date donnée
    @Query("""
            SELECT COUNT(r) FROM Request r
            WHERE r.user.id = :userId AND r.urgence = 'URGENT' AND r.createdAt >= :since
            """)
    long countUrgentByUserSince(@Param("userId") Integer userId, @Param("since") LocalDateTime since);

    @Query("""
            SELECT r FROM Request r
            WHERE r.status = 'PENDING'
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findAllActive(Pageable pageable);

    @Query("""
            SELECT r FROM Request r
            WHERE r.status = 'PENDING'
            AND r.profession.id = :professionId
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findActiveByProfession(@Param("professionId") Integer professionId, Pageable pageable);

    @Query("""
            SELECT r FROM Request r
            WHERE r.status = 'PENDING'
            AND r.town.id = :townId
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findActiveByTown(@Param("townId") Integer townId, Pageable pageable);

    @Query("""
            SELECT r FROM Request r
            WHERE r.status = 'PENDING'
            AND LOWER(r.district) LIKE LOWER(CONCAT('%', :district, '%'))
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findActiveByDistrict(@Param("district") String district, Pageable pageable);

    @Query("""
            SELECT r FROM Request r
            WHERE r.user.id = :userId
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findByUser(@Param("userId") Integer userId, Pageable pageable);

    @Query("""
            SELECT COUNT(r) FROM Request r
            WHERE r.artisan.id = :artisanId AND r.status = 'COMPLETED'
            """)
    long countCompletedByArtisan(@Param("artisanId") Integer artisanId);

    @Query("""
            SELECT r FROM Request r
            WHERE r.artisan.id = :artisanId
            ORDER BY r.createdAt DESC
            """)
    Page<Request> findByArtisan(@Param("artisanId") Integer artisanId, Pageable pageable);
}