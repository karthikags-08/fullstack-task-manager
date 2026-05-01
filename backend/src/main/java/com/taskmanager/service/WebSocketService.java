package com.taskmanager.service;

import com.taskmanager.model.dto.WebSocketMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcastTaskEvent(WebSocketMessage.EventType eventType, Object payload, String senderUsername) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type(eventType)
                .payload(payload)
                .sender(senderUsername)
                .build();

        log.debug("Broadcasting {} event from {}", eventType, senderUsername);
        messagingTemplate.convertAndSend("/topic/tasks", message);
    }

    public void sendNotificationToUser(String username, WebSocketMessage.EventType eventType, Object payload) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type(eventType)
                .payload(payload)
                .build();

        messagingTemplate.convertAndSendToUser(username, "/queue/notifications", message);
    }

    public void broadcastUserPresence(String username, boolean joined) {
        WebSocketMessage message = WebSocketMessage.builder()
                .type(joined ? WebSocketMessage.EventType.USER_JOINED : WebSocketMessage.EventType.USER_LEFT)
                .sender(username)
                .payload(username)
                .build();

        messagingTemplate.convertAndSend("/topic/presence", message);
    }
}
