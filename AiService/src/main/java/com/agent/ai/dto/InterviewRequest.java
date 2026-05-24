package com.agent.ai.dto;

import lombok.Data;

@Data
public class InterviewRequest {
    private String jobRole;
    private String answer;          // used when submitting answer
    private String sessionId;       // used when submitting answer
    private Integer questionIndex;  // which question user is answering
}
