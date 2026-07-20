package com.galand.prestavice.profession;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProfessionRepository extends JpaRepository<Profession, Integer> {
    Optional<Profession> findBySlug(String slug);
}
