package com.galand.prestavice.candidature;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.artisan.ArtisanDTO;
import com.galand.prestavice.artisan.ArtisanMapper;
import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.request.RequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class CandidatureMapper {

    private final ArtisanRepository artisanRepository;
    private final RequestRepository requestRepository;
    private final ArtisanMapper artisanMapper;

    public CandidatureDTO toDTO(Candidature c) {
        if (c == null) return null;

        ArtisanDTO artisanDTO = artisanMapper.toDTO(c.getArtisan());

        return CandidatureDTO.builder()
                .id(c.getId())
                .message(c.getMessage())
                .proposedPrice(c.getProposedPrice())
                .status(c.getStatus().name())
                .requestId(c.getRequest() != null ? c.getRequest().getId() : null)
                .requestTitre(c.getRequest() != null ? c.getRequest().getTitre() : null)
                .artisanId(artisanDTO.getId())
                .artisanFirstname(artisanDTO.getFirstname())
                .artisanLastname(artisanDTO.getLastname())
                .artisanPicture(artisanDTO.getPicture())
                .artisanWhatsapp(artisanDTO.getWhatsapp())
                .artisanProfession(artisanDTO.getProfession())
                .artisanLevel(artisanDTO.getLevel())
                .artisanBadges(artisanDTO.getBadges())
                .artisanTrust(artisanDTO.getTrust())
                .artisanCompletedJobs(artisanDTO.getCompletedJobs())
                .createdAt(c.getCreatedAt())
                .build();
    }

    public Candidature toEntity(CreateCandidatureDTO dto) {
        Request request = requestRepository.findById(dto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Demande introuvable avec l'id : " + dto.getRequestId()));

        Artisan artisan = artisanRepository.findById(dto.getArtisanId())
                .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + dto.getArtisanId()));

        return Candidature.builder()
                .message(dto.getMessage())
                .proposedPrice(dto.getProposedPrice())
                .status(CandidatureStatus.PENDING)
                .request(request)
                .artisan(artisan)
                .build();
    }

    public List<CandidatureDTO> toDTOList(List<Candidature> list) {
        return list.stream().map(this::toDTO).toList();
    }
}
