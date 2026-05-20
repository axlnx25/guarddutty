package com.douane.guarddutty;

import com.douane.guarddutty.shared.config.AppProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(AppProperties.class)
public class GuardduttyApplication {
    public static void main(String[] args) {
        SpringApplication.run(GuardduttyApplication.class, args);
    }
}
