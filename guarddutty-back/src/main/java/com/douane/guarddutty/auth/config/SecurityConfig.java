package com.douane.guarddutty.auth.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity          // active @PreAuthorize sur les controllers
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter           jwtAuthFilter;
    private final CorsConfigurationSource corsConfigurationSource;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // CORS géré par CorsConfig
            .cors(cors -> cors.configurationSource(corsConfigurationSource))
            // Pas de CSRF (API stateless JWT)
            .csrf(AbstractHttpConfigurer::disable)
            // Stateless : pas de session HTTP
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            // Règles d'accès
            .authorizeHttpRequests(auth -> auth
                // Routes publiques
                .requestMatchers("/auth/login").permitAll()
                .requestMatchers("/actuator/health").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()

                // Changement de mot de passe — tout utilisateur authentifié
                .requestMatchers("/auth/change-password").authenticated()
                .requestMatchers("/auth/logout").authenticated()

                // Routes élève
                .requestMatchers("/portal/**").hasRole("ELEVE")

                // Routes admin
                .requestMatchers(HttpMethod.GET, "/planning/**").hasAnyRole("ADMIN", "SUPER_ADMIN", "ELEVE")
                .requestMatchers("/students/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                .requestMatchers("/groups/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                .requestMatchers("/settings/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                .requestMatchers(HttpMethod.POST, "/notifications").hasAnyRole("ADMIN", "SUPER_ADMIN")
                .requestMatchers("/export/**").hasAnyRole("ADMIN", "SUPER_ADMIN")
                .requestMatchers("/admin/audit-logs").hasAnyRole("ADMIN", "SUPER_ADMIN")

                // Routes super admin uniquement
                .requestMatchers("/admin/users/**").hasRole("SUPER_ADMIN")
                .requestMatchers("/promotions/**").hasAnyRole("ADMIN", "SUPER_ADMIN")

                // Tout le reste → authentifié
                .anyRequest().authenticated()
            )
            // Réponse 401 (et non 403) pour les requêtes non authentifiées
            .exceptionHandling(ex -> ex
                    .authenticationEntryPoint((req, res, authEx) ->
                            res.sendError(HttpServletResponse.SC_UNAUTHORIZED))
            )
            // Filtre JWT avant UsernamePasswordAuthenticationFilter
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }
}
