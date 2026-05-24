package com.agent.auth.migration;

import io.mongock.api.annotations.ChangeUnit;
import io.mongock.api.annotations.Execution;
import io.mongock.api.annotations.RollbackExecution;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.Index;
import org.springframework.data.domain.Sort;

@ChangeUnit(id = "init-user-collection-add", order = "002", author = "junaid")
public class InitUserCollection {

    private final MongoTemplate mongoTemplate;

    public InitUserCollection(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @Execution
    public void execute() {

        // Create collection if not exists
        if (!mongoTemplate.collectionExists("user")) {
            mongoTemplate.createCollection("user");
        }

        // Create unique index on email with correct name
        mongoTemplate.indexOps("user")
                .ensureIndex(
                        new Index()
                                .on("email", Sort.Direction.ASC)
                                .unique()
                                .named("email")  // IMPORTANT: name matches rollback
                );
    }

    @RollbackExecution
    public void rollback() {
    	   mongoTemplate.indexOps("user").dropIndex("email_1");
    }
}