package com.agent.ai.dto;

import lombok.Data;

@Data
public class ChatRequest {
    private String message;
    private String agentType;   // RESUME, SKILL_GAP, INTERVIEW, SALARY, MASTER
}
