package com.agent.ai.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "AGENTJOBSERVICE")
public interface JobClient {

    @GetMapping("/job")
    String getAllJobs();

    @GetMapping("/job/{jobId}") 
    String getJobById(@PathVariable String jobId);
}
