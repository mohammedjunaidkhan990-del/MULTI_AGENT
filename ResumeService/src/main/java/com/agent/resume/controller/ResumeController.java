package com.agent.resume.controller;


import com.agent.resume.dto.AnalysisResponse;
import  com.agent.resume.dto.ResumeResponse;
import  com.agent.resume.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/resume")
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/upload")
    public ResponseEntity<ResumeResponse> upload(
            @RequestHeader("Authorization") String authHeader,
            @RequestParam MultipartFile file) throws IOException {
        return ResponseEntity.ok(resumeService.uploadResume(authHeader, file));
    }

    @GetMapping("/latest")
    public ResponseEntity<ResumeResponse> getLatest(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(resumeService.getLatestResume(authHeader));
    }

    @GetMapping("/history")
    public ResponseEntity<List<ResumeResponse>> getHistory(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(resumeService.getResumeHistory(authHeader));
    }

    @DeleteMapping("/{resumeId}")
    public ResponseEntity<String> delete(@PathVariable String resumeId) {
        resumeService.deleteResume(resumeId);
        return ResponseEntity.ok("Resume deleted successfully");
    }
    @PostMapping("/analysis")
    public ResponseEntity<AnalysisResponse> saveAnalysis(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody AnalysisResponse analysisRequest) {
        return ResponseEntity.ok(resumeService.saveAnalysis(authHeader, analysisRequest));
    }

    @GetMapping("/analysis")
    public ResponseEntity<AnalysisResponse> getAnalysis(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(resumeService.getAnalysis(authHeader));
    }

}
