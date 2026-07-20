package com.galand.prestavice.ville;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TownService {
    private final TownRepository townRepository;

    public Town create(Town town) {
        return townRepository.save(town);
    }

    public List<Town> findAll() {
        return townRepository.findAll();
    }

    public Town findById(int id) {
        return townRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Town not found"));
    }

    public Town update(int id, Town town) {

        Town existingTown = findById(id);

        existingTown.setName(town.getName());

        return townRepository.save(existingTown);
    }

    public void delete(int id) {
        Town town = findById(id);
        townRepository.delete(town);
    }
}
