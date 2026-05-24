package com.agent.ai.config;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AzureOpenAIConfig {

    @Value("${azure.api.endpoint}")
    private String endpoint;

    @Value("${azure.api.key}")
    private String apiKey;

    @Value("${azure.api.deployment-name}")
    private String deploymentName;

    @Bean
    public AzureOpenAiChatModel azureOpenAiChatModel() {
        return AzureOpenAiChatModel.builder()
                .endpoint(endpoint)
                .apiKey(apiKey)
                .deploymentName(deploymentName)
                .temperature(1.0)
                .build();
    }


}
