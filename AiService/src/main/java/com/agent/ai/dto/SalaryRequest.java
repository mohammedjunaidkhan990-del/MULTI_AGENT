package com.agent.ai.dto;

import lombok.Data;
import java.util.List;

@Data
public class SalaryRequest {
    private String jobRole;
    private String location;
    private String experienceLevel;
    private List<String> skills;
}
