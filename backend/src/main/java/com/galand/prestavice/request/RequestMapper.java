package com.galand.prestavice.request;

import com.galand.prestavice.profession.Profession;
import com.galand.prestavice.profession.ProfessionRepository;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRepository;
import com.galand.prestavice.ville.Town;
import com.galand.prestavice.ville.TownRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class RequestMapper {
    private final UserRepository userRepository;
    private final TownRepository townRepository;
    private final ProfessionRepository professionRepository;

    public RequestDTO toDTO(Request request) {
        if (request == null) return null;

        return RequestDTO.builder()
                .id(request.getId())
                .titre(request.getTitre())
                .district(request.getDistrict())
                .exactAddress(request.getExactAddress())
                .description(request.getDescription())
                .photos(request.getPhotos())
                .budgetOuvert(request.isBudgetOuvert())
                .budgetMin(request.getBudgetMin())
                .budgetMax(request.getBudgetMax())
                .firstPreferredDate(request.getFirstPreferredDate())
                .secondPreferredDate(request.getSecondPreferredDate())
                .urgence(request.getUrgence() != null ? request.getUrgence().name() : null)
                .urgenceJustification(request.getUrgenceJustification())
                .urgenceFrais(request.getUrgenceFrais())
                .flagsNonUrgent(request.getFlagsNonUrgent())
                .certifiedOnly(request.isCertifiedOnly())
                .status(request.getStatus() != null ? request.getStatus().name() : null)
                .townId(request.getTown() != null ? request.getTown().getId() : null)
                .town(request.getTown() != null ? request.getTown().getName() : null)
                .professionId(request.getProfession() != null ? request.getProfession().getId() : null)
                .profession(request.getProfession() != null ? request.getProfession().getName() : null)
                .userId(request.getUser() != null ? request.getUser().getId() : null)
                .userFirstname(request.getUser() != null ? request.getUser().getFirstname() : null)
                .userLastname(request.getUser() != null ? request.getUser().getLastname() : null)
                .userPhone(request.getUser() != null ? request.getUser().getPhone() : null)
                .artisanId(request.getArtisan() != null ? request.getArtisan().getId() : null)
                .artisanFirstname(request.getArtisan() != null ? request.getArtisan().getUser().getFirstname() : null)
                .artisanLastname(request.getArtisan() != null ? request.getArtisan().getUser().getLastname() : null)
                .createdAt(request.getCreatedAt())
                .updatedAt(request.getUpdatedAt())
                .build();
    }

    public Request toEntity(CreateRequestDTO dto) {
        if (dto == null) return null;

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + dto.getUserId()));

        Town town = townRepository.findById(dto.getTownId())
                .orElseThrow(() -> new RuntimeException("Ville introuvable avec l'id : " + dto.getTownId()));

        Profession profession = professionRepository.findById(dto.getProfessionId())
                .orElseThrow(() -> new RuntimeException("Profession introuvable avec l'id : " + dto.getProfessionId()));

        return Request.builder()
                .titre(dto.getTitre())
                .district(dto.getDistrict())
                .exactAddress(dto.getExactAddress())
                .description(dto.getDescription())
                .photos(dto.getPhotos() != null ? dto.getPhotos() : new ArrayList<>())
                .budgetOuvert(dto.getBudgetOuvert() == null || dto.getBudgetOuvert())
                .budgetMin(dto.getBudgetMin())
                .budgetMax(dto.getBudgetMax())
                .firstPreferredDate(dto.getFirstPreferredDate())
                .secondPreferredDate(dto.getSecondPreferredDate())
                .urgence(dto.getUrgence() != null ? dto.getUrgence() : UrgenceLevel.STANDARD)
                .urgenceJustification(dto.getUrgenceJustification())
                .certifiedOnly(dto.getCertifiedOnly() != null && dto.getCertifiedOnly())
                .status(RequestStatus.PENDING)
                .user(user)
                .town(town)
                .profession(profession)
                .artisan(null)
                .build();
    }

    public List<RequestDTO> toDTOList(List<Request> requestList) {
        return requestList.stream().map(this::toDTO).toList();
    }
}
