package com.douane.guarddutty.shared.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

/**
 * Binding des propriétés custom depuis application.yaml
 * Enregistré via @EnableConfigurationProperties dans GuardduttyApplication.
 * PAS de @Configuration ici — cela crée un doublon de bean.
 */
@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private Jwt jwt = new Jwt();
    private String timezone = "Africa/Ouagadougou";
    private Cors cors = new Cors();
    private Scheduler scheduler = new Scheduler();

    @Getter @Setter
    public static class Jwt {
        private String secret;
        private long expirationMs = 86_400_000L;
    }

    @Getter @Setter
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:5173");
    }

    @Getter @Setter
    public static class Scheduler {
        private long checkIntervalMs = 60_000L;
    }
}