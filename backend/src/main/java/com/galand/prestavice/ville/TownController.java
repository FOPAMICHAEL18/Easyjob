package com.galand.prestavice.ville;


import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/towns")
@RequiredArgsConstructor
@Tag(name = "Towns", description = "Gestion des villes")
public class TownController {

    private final TownService townService;

    @PostMapping
    @Operation(summary = "Créer une ville")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Town> create(@RequestBody Town town) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(townService.create(town));
    }

    @GetMapping({"", "/"})
    @Operation(summary = "Lister toutes les villes")
    public ResponseEntity<List<Town>> findAll() {
        return ResponseEntity.ok(townService.findAll());
    }

    @GetMapping({"/{id}", "/{id}/"})
    @Operation(summary = "Obtenir une ville par son identifiant")
    public ResponseEntity<Town> findById(@PathVariable int id) {
        return ResponseEntity.ok(townService.findById(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une ville")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Town> update(
            @PathVariable int id,
            @RequestBody Town town
    ) {
        return ResponseEntity.ok(
                townService.update(id, town)
        );
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une ville")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable int id) {
        townService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
