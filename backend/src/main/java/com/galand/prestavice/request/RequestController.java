package com.galand.prestavice.request;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/requests")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Requests", description = "Gestion des demandes d'intervention")
public class RequestController {
    private final RequestService requestService;

    @PostMapping
    @Operation(summary = "Créer une demande d'intervention")
    public ResponseEntity<RequestDTO> create(@Valid @RequestBody CreateRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(requestService.create(dto));
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Mettre à jour une demande")
    public ResponseEntity<RequestDTO> update(@PathVariable Integer id, @Valid @RequestBody UpdateRequestDTO dto) {
        return ResponseEntity.ok(requestService.update(id, dto));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Modifier le statut d'une demande")
    public ResponseEntity<RequestDTO> updateStatus(@PathVariable Integer id, @RequestParam RequestStatus status) {
        return ResponseEntity.ok(requestService.updateStatus(id, status));
    }

    @PatchMapping("/{id}/accept")
    @Operation(summary = "Un artisan accepte la demande", description = "Mise en relation — le paiement s'arrange directement entre les deux parties")
    public ResponseEntity<RequestDTO> accept(@PathVariable Integer id, @RequestParam Integer artisanId) {
        return ResponseEntity.ok(requestService.assignArtisan(id, artisanId));
    }

    @PatchMapping("/{id}/flag-non-urgent")
    @Operation(summary = "Un artisan signale qu'une demande URGENT ne l'était pas réellement")
    public ResponseEntity<RequestDTO> flagNonUrgent(@PathVariable Integer id) {
        return ResponseEntity.ok(requestService.flagNonUrgent(id));
    }

    @PatchMapping("/{id}/cancel")
    @Operation(summary = "Annuler une demande")
    public ResponseEntity<Void> cancel(@PathVariable Integer id) {
        requestService.cancel(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    @Operation(summary = "Lister toutes les demandes actives")
    public ResponseEntity<Page<RequestDTO>> findAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findAll(page, size));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Trouver une demande par ID")
    public ResponseEntity<RequestDTO> findById(@PathVariable Integer id) {
        return ResponseEntity.ok(requestService.findById(id));
    }

    @GetMapping("/profession/{professionId}")
    @Operation(summary = "Rechercher par profession")
    public ResponseEntity<Page<RequestDTO>> findActiveByProfession(
            @PathVariable Integer professionId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findActiveByProfession(professionId, page, size));
    }

    @GetMapping("/town/{townId}")
    @Operation(summary = "Rechercher par ville")
    public ResponseEntity<Page<RequestDTO>> findActiveByTown(
            @PathVariable Integer townId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findActiveByTown(townId, page, size));
    }

    @GetMapping("/district")
    @Operation(summary = "Rechercher par quartier")
    public ResponseEntity<Page<RequestDTO>> findActiveByDistrict(
            @RequestParam String district,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findActiveByDistrict(district, page, size));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Demandes d'un utilisateur (client)")
    public ResponseEntity<Page<RequestDTO>> findByUser(
            @PathVariable Integer userId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findByUser(userId, page, size));
    }

    @GetMapping("/artisan/{artisanId}")
    @Operation(summary = "Demandes assignées à un artisan")
    public ResponseEntity<Page<RequestDTO>> findByArtisan(
            @PathVariable Integer artisanId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(requestService.findByArtisan(artisanId, page, size));
    }
}
