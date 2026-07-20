package com.galand.prestavice.candidature;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/candidatures")
@RequiredArgsConstructor
@Tag(name = "Candidatures", description = "Un artisan postule à une demande, le client choisit qui il retient")
public class CandidatureController {

    private final CandidatureService candidatureService;

    @PostMapping
    @Operation(summary = "Un artisan postule à une demande d'intervention")
    public ResponseEntity<CandidatureDTO> postuler(@Valid @RequestBody CreateCandidatureDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(candidatureService.postuler(dto));
    }

    @GetMapping("/request/{requestId}")
    @Operation(summary = "Lister les candidatures reçues pour une demande (vue client)")
    public ResponseEntity<List<CandidatureDTO>> findByRequest(@PathVariable Integer requestId) {
        return ResponseEntity.ok(candidatureService.findByRequest(requestId));
    }

    @GetMapping("/artisan/{artisanId}")
    @Operation(summary = "Lister les candidatures envoyées par un artisan (vue artisan)")
    public ResponseEntity<Page<CandidatureDTO>> findByArtisan(
            @PathVariable Integer artisanId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(candidatureService.findByArtisan(artisanId, page, size));
    }

    @PatchMapping("/{id}/refuser")
    @Operation(summary = "Le client refuse cette candidature")
    public ResponseEntity<CandidatureDTO> refuser(@PathVariable Integer id) {
        return ResponseEntity.ok(candidatureService.refuser(id));
    }

    @PatchMapping("/{id}/choisir")
    @Operation(summary = "Le client choisit cette candidature — assigne l'artisan à la demande")
    public ResponseEntity<CandidatureDTO> choisir(@PathVariable Integer id) {
        return ResponseEntity.ok(candidatureService.choisir(id));
    }
}
