package com.agent.ai.controller;

import com.agent.ai.dto.*;
import com.agent.ai.model.ChatHistory;
import com.agent.ai.model.InterviewSession;
import com.agent.ai.service.AgentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/agent")
@RequiredArgsConstructor
public class AgentController {

    private final AgentService agentService;

    // Master chat - free text message
    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody ChatRequest request) {
        return ResponseEntity.ok(agentService.chat(authHeader, request));
    }

    // Analyze latest resume
    @PostMapping("/resume/analyze")
    public ResponseEntity<ChatResponse> analyzeResume(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(agentService.analyzeResume(authHeader));
    }

    // Skill gap analysis
    @PostMapping("/skill-gap")
    public ResponseEntity<ChatResponse> skillGap(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody SkillGapRequest request) {
        return ResponseEntity.ok(agentService.analyzeSkillGap(authHeader, request));
    }

    // Start mock interview
    @PostMapping("/interview/start")
    public ResponseEntity<ChatResponse> startInterview(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody InterviewRequest request) {
        return ResponseEntity.ok(agentService.startInterview(authHeader, request));
    }

    // Submit answer
    @PostMapping("/interview/answer")
    public ResponseEntity<ChatResponse> submitAnswer(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody InterviewRequest request) {
        return ResponseEntity.ok(agentService.submitAnswer(authHeader, request));
    }

    // Salary advice
    @PostMapping("/salary")
    public ResponseEntity<ChatResponse> salaryAdvice(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody SalaryRequest request) {
        return ResponseEntity.ok(agentService.getSalaryAdvice(authHeader, request));
    }

    // Get chat history
    @GetMapping("/history")
    public ResponseEntity<List<ChatHistory>> getChatHistory(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(agentService.getChatHistory(authHeader));
    }

    // Get interview sessions
    @GetMapping("/interview/sessions")
    public ResponseEntity<List<InterviewSession>> getInterviewSessions(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(agentService.getInterviewSessions(authHeader));
    }
}
