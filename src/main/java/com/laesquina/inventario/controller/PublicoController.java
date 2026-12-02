package com.laesquina.inventario.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Recurso publico de verificacion (referencia minima de integracion trabajada en S14).
 *
 * GET /api/publico/saludo no exige token: Angular lo consume en la pantalla de login
 * para comprobar que el backend esta encendido y que CORS permite la comunicacion.
 */
@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    @GetMapping("/saludo")
    public Map<String, Object> saludo() {
        Map<String, Object> respuesta = new LinkedHashMap<>();
        respuesta.put("mensaje", "API de inventario La Esquina en funcionamiento");
        respuesta.put("aplicacion", "inventario-la-esquina");
        respuesta.put("fecha", LocalDateTime.now().toString());
        return respuesta;
    }
}
