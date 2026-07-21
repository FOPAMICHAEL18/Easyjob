package com.galand.prestavice.artisan;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/v1/artisans")
@RestController
@Slf4j
@RequiredArgsConstructor
@Tag(name = "Artisans", description = "Gestion des artisans")
public class ArtisanController {
    private final ArtisanService artisanService;

    @PostMapping
    @Operation(summary = "Créer un artisan à partir d'un compte utilisateur existant")
    public ResponseEntity<ArtisanDTO> create(@Valid @RequestBody CreateArtisanDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(artisanService.create(dto));
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Mettre à jour un artisan")
    public ResponseEntity<ArtisanDTO> update(@PathVariable Integer id, @Valid @RequestBody UpdateArtisanDTO dto) {
        return ResponseEntity.ok(artisanService.update(id, dto));
    }

    @PatchMapping("/{id}/certify")
    @Operation(summary = "Certifier un artisan (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArtisanDTO> certify(@PathVariable Integer id) {
        return ResponseEntity.ok(artisanService.certify(id));
    }

    @PatchMapping("/{id}/review")
    @Operation(summary = "Revoir le dossier de vérification d'un artisan (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArtisanDTO> review(@PathVariable Integer id, @RequestBody ReviewArtisanDTO dto) {
        return ResponseEntity.ok(artisanService.review(id, dto));
    }

    @PatchMapping("/{id}/suspend")
    @Operation(summary = "Suspendre temporairement un artisan (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArtisanDTO> suspend(@PathVariable Integer id, @RequestBody ReviewArtisanDTO dto) {
        return ResponseEntity.ok(artisanService.suspend(id, dto));
    }

    @PatchMapping("/{id}/reinstate")
    @Operation(summary = "Réactiver un artisan suspendu (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<ArtisanDTO> reinstate(@PathVariable Integer id) {
        return ResponseEntity.ok(artisanService.reinstate(id));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un artisan")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        artisanService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @Operation(summary = "Lister tous les artisans, triés par Trust Score décroissant")
    public ResponseEntity<Page<ArtisanDTO>> findAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(artisanService.findAll(page, size));
    }

    @GetMapping("/admin")
    @Operation(summary = "Lister tous les artisans pour la revue sécurité (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Page<ArtisanDTO>> findAllForAdmin(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "100") int size) {
        return ResponseEntity.ok(artisanService.findAllForAdmin(page, size));
    }

    @GetMapping("/certified")
    @Operation(summary = "Lister les artisans certifiés")
    public ResponseEntity<List<ArtisanDTO>> findAllCertified() {
        return ResponseEntity.ok(artisanService.findAllCertified());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Trouver un artisan par ID")
    public ResponseEntity<ArtisanDTO> findById(@PathVariable Integer id) {
        return ResponseEntity.ok(artisanService.findById(id));
    }

    @GetMapping("/by-user/{userId}")
    @Operation(summary = "Trouver le profil artisan d'un utilisateur connecté")
    public ResponseEntity<ArtisanDTO> findByUserId(@PathVariable Integer userId) {
        return ResponseEntity.ok(artisanService.findByUserId(userId));
    }

    @GetMapping("/search")
    @Operation(summary = "Rechercher par ville et/ou profession, ou par géolocalisation (lat/lng)")
    public ResponseEntity<Page<ArtisanDTO>> search(
            @RequestParam(required = false) Integer townId,
            @RequestParam(required = false) Integer professionId,
            @RequestParam(required = false) String quartier,
            @RequestParam(required = false) Double lat,
            @RequestParam(required = false) Double lng,
            @RequestParam(required = false) Double radiusKm,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        // Recherche géolocalisée : prioritaire si lat/lng fournis (ex: bouton "Près de moi")
        if (lat != null && lng != null) {
            return ResponseEntity.ok(artisanService.searchNear(lat, lng, radiusKm, professionId, page, size));
        }
        if (quartier != null && !quartier.isBlank()) {
            return ResponseEntity.ok(artisanService.searchByFilters(townId, professionId, quartier, page, size));
        }
        if (townId != null && professionId != null) {
            return ResponseEntity.ok(artisanService.findByTownAndProfession(townId, professionId, page, size));
        }
        if (professionId != null) {
            return ResponseEntity.ok(artisanService.findByProfession(professionId, page, size));
        }
        if (townId != null) {
            return ResponseEntity.ok(artisanService.findByTown(townId, page, size));
        }
        return ResponseEntity.ok(artisanService.findAll(page, size));
    }
}
