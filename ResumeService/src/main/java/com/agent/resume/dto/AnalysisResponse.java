package com.agent.resume.dto;


import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AnalysisResponse {
    private String id;
    private String resumeId;
    private Integer atsScore;
    private String strengths;
    private String weaknesses;
    private String suggestions;
    private LocalDateTime analyzedAt;
}
