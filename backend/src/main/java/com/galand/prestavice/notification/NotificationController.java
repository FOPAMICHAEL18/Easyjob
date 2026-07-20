package com.galand.prestavice.notification;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping("/user/{userId}")
    @Operation(summary = "Lister les notifications d'un utilisateur")
    public ResponseEntity<List<NotificationDTO>> findByUser(@PathVariable Integer userId) {
        return ResponseEntity.ok(notificationService.findByUser(userId));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Marquer une notification comme lue")
    public ResponseEntity<Void> markRead(@PathVariable Integer id) {
        notificationService.markRead(id);
        return ResponseEntity.noContent().build();
    }
}
