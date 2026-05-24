package com.agent.ai.dto;

import lombok.Data;
import java.util.List;

@Data
public class SkillGapRequest {
    private List<String> userSkills;
    private List<String> requiredSkills;
    private String jobTitle;
}
