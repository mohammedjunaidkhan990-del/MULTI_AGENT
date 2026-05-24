package com.agent.job.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.agent.job.dto.JobRequest;
import com.agent.job.dto.JobResponse;
import com.agent.job.service.JobService;

import java.util.List;

@RestController
@RequestMapping("/job")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    // ADMIN endpoints
    @PostMapping
    public ResponseEntity<JobResponse> postJob(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.postJob(authHeader, request));
    }

    @PutMapping("/{jobId}")
    public ResponseEntity<JobResponse> updateJob(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String jobId,
            @RequestBody JobRequest request) {
        return ResponseEntity.ok(jobService.updateJob(authHeader, jobId, request));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<String> deleteJob(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable String jobId) {
        jobService.deleteJob(authHeader, jobId);
        return ResponseEntity.ok("Job deleted successfully");
    }

    // USER endpoints
    @GetMapping
    public ResponseEntity<List<JobResponse>> getAllJobs() {
        return ResponseEntity.ok(jobService.getAllJobs());
    }

    @GetMapping("/{jobId}")
    public ResponseEntity<JobResponse> getJobById(@PathVariable String jobId) {
        return ResponseEntity.ok(jobService.getJobById(jobId));
    }

    @GetMapping("/search/title")
    public ResponseEntity<List<JobResponse>> searchByTitle(@RequestParam String title) {
        return ResponseEntity.ok(jobService.searchByTitle(title));
    }

    @GetMapping("/search/location")
    public ResponseEntity<List<JobResponse>> searchByLocation(@RequestParam String location) {
        return ResponseEntity.ok(jobService.searchByLocation(location));
    }

    @GetMapping("/search/experience")
    public ResponseEntity<List<JobResponse>> filterByExperience(@RequestParam String level) {
        return ResponseEntity.ok(jobService.filterByExperience(level));
    }

    @GetMapping("/search/skills")
    public ResponseEntity<List<JobResponse>> searchBySkills(@RequestParam List<String> skills) {
        return ResponseEntity.ok(jobService.searchBySkills(skills));
    }
}
