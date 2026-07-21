package com.galand.prestavice.profession;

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
@RequestMapping("/api/v1/professions")
@RequiredArgsConstructor
@Tag(name = "Professions", description = "Gestion des professions")
public class ProfessionController {

    private final ProfessionService professionService;

    @PostMapping
    @Operation(summary = "Créer une profession")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Profession> create(
            @RequestBody Profession profession
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(professionService.create(profession));
    }

    @GetMapping({"", "/"})
    @Operation(summary = "Lister toutes les professions")
    public ResponseEntity<List<Profession>> findAll() {
        return ResponseEntity.ok(professionService.findAll());
    }

    @GetMapping({"/{id}", "/{id}/"})
    @Operation(summary = "Obtenir une profession par son identifiant")
    public ResponseEntity<Profession> findById(
            @PathVariable int id
    ) {
        return ResponseEntity.ok(
                professionService.findById(id)
        );
    }

    @PutMapping("/{id}")
    @Operation(summary = "Modifier une profession")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Profession> update(
            @PathVariable int id,
            @RequestBody Profession profession
    ) {
        return ResponseEntity.ok(
                professionService.update(id, profession)
        );
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une profession")
    @org.springframework.security.access.prepost.PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> delete(
            @PathVariable int id
    ) {
        professionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
