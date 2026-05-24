package com.agent.ai.dto;

import lombok.Data;

@Data
public class ChatResponse {
    private String agentType;
    private String response;
    private String timestamp;
    private String sessionId; // populated for interview start response
}
