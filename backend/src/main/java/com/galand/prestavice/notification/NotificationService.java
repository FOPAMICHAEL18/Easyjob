package com.galand.prestavice.notification;

import com.galand.prestavice.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public void notify(User user, String title, String description, String icon) {
        notificationRepository.save(Notification.builder()
                .user(user).title(title).description(description).icon(icon).unread(true).build());
    }

    public List<NotificationDTO> findByUser(Integer userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(n -> NotificationDTO.builder()
                        .id(n.getId()).title(n.getTitle()).description(n.getDescription())
                        .icon(n.getIcon()).unread(n.isUnread()).createdAt(n.getCreatedAt())
                        .build())
                .toList();
    }

    public void markRead(Integer id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setUnread(false);
            notificationRepository.save(n);
        });
    }
}
