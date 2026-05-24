package com.agent.gateway.config;


import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableReactiveMethodSecurity;
import org.springframework.security.config.web.server.SecurityWebFiltersOrder;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

import com.agent.gateway.filter.JwtAuthFilter;



@Configuration
@EnableReactiveMethodSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    SecurityWebFilterChain securityFilterChain(ServerHttpSecurity http) {
        return http
            .csrf(ServerHttpSecurity.CsrfSpec::disable)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            // disable Spring Security's own CORS — CorsWebFilter bean handles it
            .cors(ServerHttpSecurity.CorsSpec::disable)
            .authorizeExchange(exchanges -> exchanges
                .pathMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
                .pathMatchers("/webjars/**", "/v3/api-docs/**", "/swagger-ui.html").permitAll()
                .pathMatchers("/auth/**").permitAll()
                .pathMatchers("/driver/**").permitAll()

                // Job service
                .pathMatchers(org.springframework.http.HttpMethod.GET, "/job/**").hasAnyRole("ADMIN", "USER")
                .pathMatchers(org.springframework.http.HttpMethod.POST, "/job/**").hasRole("ADMIN")
                .pathMatchers(org.springframework.http.HttpMethod.PUT, "/job/**").hasRole("ADMIN")
                .pathMatchers(org.springframework.http.HttpMethod.DELETE, "/job/**").hasRole("ADMIN")

                // AI agent service
                .pathMatchers("/agent/**").hasAnyRole("ADMIN", "USER")

                // Resume service
                .pathMatchers("/resume/admin/**").hasRole("ADMIN")
                .pathMatchers("/resume/user/**").hasRole("USER")
                .pathMatchers("/resume/**").hasAnyRole("ADMIN", "USER")

                .pathMatchers("/load/user/**").hasRole("USER")
                .pathMatchers("/load/admin/**").hasRole("ADMIN")
                .pathMatchers("/load/**").hasAnyRole("ADMIN", "USER")

                .anyExchange().authenticated()
            )
            .addFilterAt(jwtAuthFilter, SecurityWebFiltersOrder.AUTHENTICATION)
            .build();
    }
}