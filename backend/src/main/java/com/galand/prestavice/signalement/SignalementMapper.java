package com.galand.prestavice.signalement;

import com.galand.prestavice.artisan.Artisan;
import com.galand.prestavice.artisan.ArtisanRepository;
import com.galand.prestavice.request.Request;
import com.galand.prestavice.request.RequestRepository;
import com.galand.prestavice.user.User;
import com.galand.prestavice.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
public class SignalementMapper {

    private final UserRepository userRepository;
    private final ArtisanRepository artisanRepository;
    private final RequestRepository requestRepository;

    public SignalementDTO toDTO(Signalement s) {
        if (s == null) return null;
        return SignalementDTO.builder()
                .id(s.getId())
                .motif(s.getMotif() != null ? s.getMotif().name() : null)
                .description(s.getDescription())
                .proofUrl(s.getProofUrl())
                .status(s.getStatus() != null ? s.getStatus().name() : null)
                .reporterId(s.getReporter() != null ? s.getReporter().getId() : null)
                .reporterFirstname(s.getReporter() != null ? s.getReporter().getFirstname() : null)
                .reporterLastname(s.getReporter() != null ? s.getReporter().getLastname() : null)
                .reportedArtisanId(s.getReportedArtisan() != null ? s.getReportedArtisan().getId() : null)
                .reportedArtisanFirstname(s.getReportedArtisan() != null && s.getReportedArtisan().getUser() != null ? s.getReportedArtisan().getUser().getFirstname() : null)
                .reportedArtisanLastname(s.getReportedArtisan() != null && s.getReportedArtisan().getUser() != null ? s.getReportedArtisan().getUser().getLastname() : null)
                .reportedUserId(s.getReportedUser() != null ? s.getReportedUser().getId() : null)
                .reportedUserFirstname(s.getReportedUser() != null ? s.getReportedUser().getFirstname() : null)
                .reportedUserLastname(s.getReportedUser() != null ? s.getReportedUser().getLastname() : null)
                .requestId(s.getRequest() != null ? s.getRequest().getId() : null)
                .createdAt(s.getCreatedAt())
                .build();
    }

    public Signalement toEntity(CreateSignalementDTO dto) {
        User reporter = userRepository.findById(dto.getReporterId())
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + dto.getReporterId()));

        Artisan reportedArtisan = null;
        if (dto.getReportedArtisanId() != null) {
            reportedArtisan = artisanRepository.findById(dto.getReportedArtisanId())
                    .orElseThrow(() -> new RuntimeException("Artisan introuvable avec l'id : " + dto.getReportedArtisanId()));
        }

        User reportedUser = null;
        if (dto.getReportedUserId() != null) {
            reportedUser = userRepository.findById(dto.getReportedUserId())
                    .orElseThrow(() -> new RuntimeException("Utilisateur introuvable avec l'id : " + dto.getReportedUserId()));
        }

        Request request = null;
        if (dto.getRequestId() != null) {
            request = requestRepository.findById(dto.getRequestId()).orElse(null);
        }

        return Signalement.builder()
                .motif(dto.getMotif())
                .description(dto.getDescription())
                .proofUrl(dto.getProofUrl())
                .status(SignalementStatus.PENDING)
                .reporter(reporter)
                .reportedArtisan(reportedArtisan)
                .reportedUser(reportedUser)
                .request(request)
                .build();
    }

    public List<SignalementDTO> toDTOList(List<Signalement> list) {
        return list.stream().map(this::toDTO).toList();
    }
}
