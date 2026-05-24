package com.agent.ai.agents;

import dev.langchain4j.model.azure.AzureOpenAiChatModel;
import dev.langchain4j.model.input.Prompt;
import dev.langchain4j.model.input.PromptTemplate;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class JobSkillGapAgent {

    private final AzureOpenAiChatModel chatModel;

    public String analyze(List<String> userSkills, List<String> requiredSkills, String jobTitle) {
        PromptTemplate template = PromptTemplate.from(
            "You are a career advisor specializing in skill gap analysis.\n" +
            "Job Title: {{jobTitle}}\n" +
            "User Skills: {{userSkills}}\n" +
            "Required Skills for the job: {{requiredSkills}}\n\n" +
            "Provide:\n" +
            "1. Match Percentage\n" +
            "2. Matched Skills\n" +
            "3. Missing Skills\n" +
            "4. Recommended courses or certifications to fill the gaps"
        );

        Prompt prompt = template.apply(Map.of(
                "jobTitle", jobTitle,
                "userSkills", String.join(", ", userSkills),
                "requiredSkills", String.join(", ", requiredSkills)
        ));
        return chatModel.generate(prompt.text());
    }
}
