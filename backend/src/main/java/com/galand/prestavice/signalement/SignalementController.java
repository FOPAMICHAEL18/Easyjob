package com.galand.prestavice.signalement;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/signalements")
@RequiredArgsConstructor
@Tag(name = "Signalements", description = "Signalement client -> artisan ou artisan -> client (arnaque, harcèlement, non-paiement...)")
public class SignalementController {

    private final SignalementService signalementService;

    @PostMapping
    @Operation(summary = "Créer un signalement")
    public ResponseEntity<SignalementDTO> create(@Valid @RequestBody CreateSignalementDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(signalementService.create(dto));
    }

    @GetMapping
    @Operation(summary = "Lister tous les signalements (vue admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<List<SignalementDTO>> findAll() {
        return ResponseEntity.ok(signalementService.findAll());
    }

    @GetMapping("/artisan/{artisanId}")
    @Operation(summary = "Signalements reçus par un artisan")
    public ResponseEntity<List<SignalementDTO>> findByReportedArtisan(@PathVariable Integer artisanId) {
        return ResponseEntity.ok(signalementService.findByReportedArtisan(artisanId));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Signalements reçus par un client")
    public ResponseEntity<List<SignalementDTO>> findByReportedUser(@PathVariable Integer userId) {
        return ResponseEntity.ok(signalementService.findByReportedUser(userId));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Modifier le statut de traitement d'un signalement (admin)")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<SignalementDTO> updateStatus(@PathVariable Integer id, @RequestParam SignalementStatus status) {
        return ResponseEntity.ok(signalementService.updateStatus(id, status));
    }
}
