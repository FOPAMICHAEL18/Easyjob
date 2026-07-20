package com.galand.prestavice.profession;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProfessionService {
    private final ProfessionRepository professionRepository;

    public Profession create(Profession profession) {
        return professionRepository.save(profession);
    }

    public List<Profession> findAll() {
        return professionRepository.findAll();
    }

    public Profession findById(Integer id) {
        return professionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Profession not found with id : " + id));
    }

    public Profession update(Integer id, Profession profession) {

        Profession existingProfession = findById(id);

        existingProfession.setName(profession.getName());

        return professionRepository.save(existingProfession);
    }

    public void delete(Integer id) {

        Profession profession = findById(id);

        professionRepository.delete(profession);
    }
}
