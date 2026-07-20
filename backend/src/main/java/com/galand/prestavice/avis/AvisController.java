package com.galand.prestavice.avis;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/avis")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Avis", description = "Évaluations des artisans (Trust Score transparent)")
public class AvisController {

    private final AvisService avisService;

    @PostMapping
    @Operation(summary = "Laisser un avis", description = "Note multi-critères (qualité, délai, communication, honnêteté, propreté)")
    public ResponseEntity<AvisDTO> create(@Valid @RequestBody CreateAvisDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(avisService.create(dto));
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Modifier un avis")
    public ResponseEntity<AvisDTO> update(@PathVariable Integer id, @Valid @RequestBody UpdateAvisDTO dto) {
        return ResponseEntity.ok(avisService.update(id, dto));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Trouver un avis par ID")
    public ResponseEntity<AvisDTO> findById(@PathVariable Integer id) {
        return ResponseEntity.ok(avisService.findById(id));
    }

    @GetMapping("/artisan/{artisanId}")
    @Operation(summary = "Lister les avis d'un artisan")
    public ResponseEntity<List<AvisDTO>> findByArtisan(@PathVariable Integer artisanId) {
        return ResponseEntity.ok(avisService.findByArtisan(artisanId));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Lister les avis laissés par un client (Mes avis)")
    public ResponseEntity<List<AvisDTO>> findByUser(@PathVariable Integer userId) {
        return ResponseEntity.ok(avisService.findByUser(userId));
    }

    @PatchMapping("/{id}/reponse")
    @Operation(summary = "L'artisan répond à un avis reçu (en attente de validation admin)")
    public ResponseEntity<AvisDTO> repondre(@PathVariable Integer id, @RequestParam String reponse) {
        return ResponseEntity.ok(avisService.repondre(id, reponse));
    }

    @PatchMapping("/{id}/valider-reponse")
    @Operation(summary = "Admin valide ou rejette la réponse d'un artisan")
    public ResponseEntity<AvisDTO> validerReponse(@PathVariable Integer id, @RequestParam boolean validee) {
        return ResponseEntity.ok(avisService.validerReponse(id, validee));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un avis")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        avisService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
