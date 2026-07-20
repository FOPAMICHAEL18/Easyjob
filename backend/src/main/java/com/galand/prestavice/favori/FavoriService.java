package com.galand.prestavice.favori;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FavoriService {

    private final FavoriRepository favoriRepository;
    private final UserRepository userRepository;
    private final ArtisanRepository artisanRepository;

    /**
     * Toggle : ajoute le favori s'il n'existe pas, le retire sinon.
     * Retourne true si le favori est désormais actif.
     */
    public boolean toggle(Integer userId, Integer artisanId) {
        var existing = favoriRepository.findByUserIdAndArtisanId(userId, artisanId);
        if (existing.isPresent()) {
            favoriRepository.delete(existing.get());
            return false;
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + userId));
        Artisan artisan = artisanRepository.findById(artisanId)
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + artisanId));

        favoriRepository.save(Favori.builder().user(user).artisan(artisan).build());
        return true;
    }

    public List<Integer> findArtisanIdsByUser(Integer userId) {
        return favoriRepository.findByUserId(userId).stream()
                .map(f -> f.getArtisan().getId())
                .toList();
    }
}
