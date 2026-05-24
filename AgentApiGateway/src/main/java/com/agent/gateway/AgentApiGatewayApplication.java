package com.agent.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class AgentApiGatewayApplication {

	public static void main(String[] args) {
		SpringApplication.run(AgentApiGatewayApplication.class, args);
	}

}
