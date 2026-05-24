package com.agent.ai.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "chat_history")
@Data
public class ChatHistory {

    @Id
    private String id;

    private String username;
    private String agentType;      // RESUME, SKILL_GAP, INTERVIEW, SALARY, MASTER
    private String userMessage;
    private String agentResponse;
    private LocalDateTime timestamp = LocalDateTime.now();
}
