package com.agent.ai.client;

import com.agent.ai.dto.ResumeAnalysisRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "AGENTRESUMESERVICE")
public interface ResumeClient {

    @GetMapping("/resume/latest")
    String getLatestResume(@RequestHeader("Authorization") String authHeader);

    @PostMapping("/resume/analysis")
    String saveAnalysis(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody ResumeAnalysisRequest request);
}
