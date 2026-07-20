package com.galand.prestavice;

import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.profession.ProfessionRepository;
import com.galand.prestavice.ville.Town;
import com.galand.prestavice.ville.TownRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Peuple les référentiels (professions, villes) au premier démarrage, avec
 * les mêmes valeurs que celles utilisées côté frontend (data.js) — garantit
 * que les catégories/icônes du frontend correspondent bien aux enregistrements
 * backend via le champ "slug".
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final ProfessionRepository professionRepository;
    private final TownRepository townRepository;

    private record ProfSeed(String slug, String name, String icon, String priceRange) {}

    @Override
    public void run(String... args) {
        if (professionRepository.count() == 0) {
            List<ProfSeed> seeds = List.of(
                    new ProfSeed("plomberie", "Plomberie", "wrench", "5K–20K FCFA"),
                    new ProfSeed("electricite", "Électricité", "bolt", "8K–25K FCFA"),
                    new ProfSeed("nettoyage", "Nettoyage", "broom", "10K–50K FCFA"),
                    new ProfSeed("menuiserie", "Menuiserie", "hammer", "15K–100K FCFA"),
                    new ProfSeed("peinture", "Peinture", "palette", "20K–80K FCFA"),
                    new ProfSeed("electromenager", "Électroménager", "tv", "10K–30K FCFA"),
                    new ProfSeed("couture", "Couture", "needle", "5K–15K FCFA"),
                    new ProfSeed("jardinage", "Jardinage", "leaf", "10K–40K FCFA"),
                    new ProfSeed("demenagement", "Déménagement", "box", "30K–150K FCFA"),
                    new ProfSeed("maconnerie", "Maçonnerie", "brick", "25K–100K FCFA")
            );
            seeds.forEach(s -> professionRepository.save(
                    Profession.builder().slug(s.slug()).name(s.name()).icon(s.icon()).priceRange(s.priceRange()).build()
            ));
            log.info("Seed: {} professions créées", seeds.size());
        }

        if (townRepository.count() == 0) {
            List<String> villes = List.of(
                    "Yaoundé", "Douala", "Bafoussam", "Kumba", "Buea", "Garoua",
                    "Bamenda", "Edéa", "Limbé", "Dschang", "Kribi", "Ngaoundéré"
            );
            villes.forEach(v -> townRepository.save(Town.builder().name(v).build()));
            log.info("Seed: {} villes créées", villes.size());
        }
    }
}
