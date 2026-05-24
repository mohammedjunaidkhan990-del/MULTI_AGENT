package com.agent.ai.repository;

import com.agent.ai.model.ChatHistory;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface ChatHistoryRepository extends MongoRepository<ChatHistory, String> {
    List<ChatHistory> findByUsernameOrderByTimestampDesc(String username);
    List<ChatHistory> findByUsernameAndAgentTypeOrderByTimestampDesc(String username, String agentType);
}
