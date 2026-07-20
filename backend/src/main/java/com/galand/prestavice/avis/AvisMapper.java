package com.galand.prestavice.avis;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.request.RequestRepository;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AvisMapper {
    private final UserRepository userRepository;
    private final ArtisanRepository artisanRepository;
    private final RequestRepository requestRepository;

    public AvisDTO toDTO(Avis avis) {
        if (avis == null) return null;

        return AvisDTO.builder()
                .id(avis.getId())
                .message(avis.getMessage())
                .qualityNote(avis.getQualityNote())
                .speedNote(avis.getSpeedNote())
                .communicationNote(avis.getCommunicationNote())
                .honestyNote(avis.getHonestyNote())
                .cleanlinessNote(avis.getCleanlinessNote())
                .photos(avis.getPhotos())
                .reponseArtisan(avis.getReponseArtisan())
                .reponseValidee(avis.isReponseValidee())
                .averageNote(Math.round(avis.getAverageNote() * 100) / 100.0)
                .requestId(avis.getRequest() != null ? avis.getRequest().getId() : null)
                .artisanId(avis.getArtisan() != null ? avis.getArtisan().getId() : null)
                .userFirstname(avis.getUser() != null ? avis.getUser().getFirstname() : null)
                .userLastname(avis.getUser() != null ? avis.getUser().getLastname() : null)
                .artisanFirstname(avis.getArtisan() != null ? avis.getArtisan().getUser().getFirstname() : null)
                .artisanLastname(avis.getArtisan() != null ? avis.getArtisan().getUser().getLastname() : null)
                .createdAt(avis.getCreatedAt())
                .build();
    }

    public Avis toEntity(CreateAvisDTO dto) {
        if (dto == null) return null;

        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + dto.getUserId()));

        Request request = requestRepository.findById(dto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Demande d'intervention introuvable avec l'id : " + dto.getRequestId()));

        Artisan artisan = artisanRepository.findById(dto.getArtisanId())
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + dto.getArtisanId()));

        return Avis.builder()
                .message(dto.getMessage())
                .qualityNote(dto.getQualityNote())
                .speedNote(dto.getSpeedNote())
                .communicationNote(dto.getCommunicationNote())
                .honestyNote(dto.getHonestyNote())
                .cleanlinessNote(dto.getCleanlinessNote())
                .photos(dto.getPhotos())
                .request(request)
                .user(user)
                .artisan(artisan)
                .build();
    }

    public List<AvisDTO> toDTOList(List<Avis> avisList) {
        return avisList.stream().map(this::toDTO).toList();
    }
}
