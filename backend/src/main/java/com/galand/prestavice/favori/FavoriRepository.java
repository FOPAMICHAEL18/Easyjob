package com.galand.prestavice.favori;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoriRepository extends JpaRepository<Favori, Integer> {
    List<Favori> findByUserId(Integer userId);
    Optional<Favori> findByUserIdAndArtisanId(Integer userId, Integer artisanId);
    boolean existsByUserIdAndArtisanId(Integer userId, Integer artisanId);
    long countByArtisanId(Integer artisanId);
}
