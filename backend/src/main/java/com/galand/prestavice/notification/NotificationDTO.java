package com.galand.prestavice.notification;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class NotificationDTO {
    private Integer id;
    private String title;
    private String description;
    private String icon;
    private boolean unread;
    private LocalDateTime createdAt;
}
