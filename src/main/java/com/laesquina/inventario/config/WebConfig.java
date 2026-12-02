package com.laesquina.inventario.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * CORS: autoriza al frontend Angular a consumir la API desde otro origen.
 *
 * Los origenes permitidos se leen de app.cors.origenes (variable de entorno CORS_ORIGENES).
 * En desarrollo es http://localhost:4200; al desplegar se agrega el dominio publico del
 * frontend, separado por comas, sin modificar el codigo.
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Value("${app.cors.origenes:http://localhost:4200}")
    private String[] origenes;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(origenes)
                .allowedMethods("GET", "POST", "PUT", "DELETE")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
