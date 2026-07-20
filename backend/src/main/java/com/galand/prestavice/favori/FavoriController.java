package com.galand.prestavice.favori;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/favoris")
@RequiredArgsConstructor
@Tag(name = "Favoris", description = "Prestataires favoris d'un client")
public class FavoriController {

    private final FavoriService favoriService;

    @PostMapping("/toggle")
    @Operation(summary = "Ajouter/retirer un artisan des favoris")
    public ResponseEntity<Map<String, Boolean>> toggle(@RequestParam Integer userId, @RequestParam Integer artisanId) {
        boolean active = favoriService.toggle(userId, artisanId);
        return ResponseEntity.ok(Map.of("favori", active));
    }

    @GetMapping("/user/{userId}")
    @Operation(summary = "Lister les ids d'artisans favoris d'un utilisateur")
    public ResponseEntity<List<Integer>> findByUser(@PathVariable Integer userId) {
        return ResponseEntity.ok(favoriService.findArtisanIdsByUser(userId));
    }
}
