package com.agent.ai.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "interview_sessions")
@Data
public class InterviewSession {

    @Id
    private String id;

    private String username;
    private String jobRole;
    private List<String> questions;
    private List<String> answers;
    private List<String> feedbacks;
    private Integer finalScore;
    private String status;          // ONGOING, COMPLETED
    private LocalDateTime createdAt = LocalDateTime.now();
}
