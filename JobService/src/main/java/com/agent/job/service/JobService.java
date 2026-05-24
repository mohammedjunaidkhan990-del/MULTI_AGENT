package com.agent.job.service;



import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import com.agent.job.dto.JobRequest;
import com.agent.job.dto.JobResponse;
import com.agent.job.model.Job;
import com.agent.job.repository.JobRepository;
import com.agent.job.util.JwtUtil;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final JwtUtil jwtUtil;

    // ADMIN - post a job
    public JobResponse postJob(String authHeader, JobRequest request) {
        String role = jwtUtil.extractRole(jwtUtil.extractTokenFromHeader(authHeader));
        if (!role.equals("ROLE_ADMIN")) {
            throw new RuntimeException("Only admins can post jobs");
        }
        String username = jwtUtil.extractUsername(jwtUtil.extractTokenFromHeader(authHeader));

        Job job = new Job();
        job.setTitle(request.getTitle());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setSalaryRange(request.getSalaryRange());
        job.setJobDescription(request.getJobDescription());
        job.setRequiredSkills(request.getRequiredSkills());
        job.setPostedBy(username);
        jobRepository.save(job);

        return mapToResponse(job);
    }

    // ADMIN - update a job
    public JobResponse updateJob(String authHeader, String jobId, JobRequest request) {
        String role = jwtUtil.extractRole(jwtUtil.extractTokenFromHeader(authHeader));
        if (!role.equals("ROLE_ADMIN")) {
            throw new RuntimeException("Only admins can update jobs");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found: " + jobId));

        job.setTitle(request.getTitle());
        job.setCompany(request.getCompany());
        job.setLocation(request.getLocation());
        job.setExperienceLevel(request.getExperienceLevel());
        job.setSalaryRange(request.getSalaryRange());
        job.setJobDescription(request.getJobDescription());
        job.setRequiredSkills(request.getRequiredSkills());
        jobRepository.save(job);

        return mapToResponse(job);
    }

    // ADMIN - delete a job
    public void deleteJob(String authHeader, String jobId) {
        String role = jwtUtil.extractRole(jwtUtil.extractTokenFromHeader(authHeader));
        if (!role.equals("ROLE_ADMIN")) {
            throw new RuntimeException("Only admins can delete jobs");
        }
        jobRepository.deleteById(jobId);
    }

    // USER - get all jobs
    public List<JobResponse> getAllJobs() {
        return jobRepository.findAll()
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // USER - get job by id
    public JobResponse getJobById(String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found: " + jobId));
        return mapToResponse(job);
    }

    // USER - search by title
    public List<JobResponse> searchByTitle(String title) {
        return jobRepository.findByTitleContainingIgnoreCase(title)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // USER - search by location
    public List<JobResponse> searchByLocation(String location) {
        return jobRepository.findByLocationContainingIgnoreCase(location)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // USER - filter by experience level
    public List<JobResponse> filterByExperience(String level) {
        return jobRepository.findByExperienceLevel(level)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    // USER - search by skills
    public List<JobResponse> searchBySkills(List<String> skills) {
        return jobRepository.findByRequiredSkillsIn(skills)
                .stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    private JobResponse mapToResponse(Job job) {
        JobResponse response = new JobResponse();
        response.setId(job.getId());
        response.setTitle(job.getTitle());
        response.setCompany(job.getCompany());
        response.setLocation(job.getLocation());
        response.setExperienceLevel(job.getExperienceLevel());
        response.setSalaryRange(job.getSalaryRange());
        response.setJobDescription(job.getJobDescription());
        response.setRequiredSkills(job.getRequiredSkills());
        response.setPostedBy(job.getPostedBy());
        response.setPostedAt(job.getPostedAt());
        return response;
    }
}
