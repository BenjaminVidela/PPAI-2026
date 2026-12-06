package com.ppai.cu36;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class Cu36Application {
    public static void main(String[] args) {
        // Windows informa la zona "America/Buenos_Aires" (nombre viejo) y PostgreSQL la rechaza
        // al conectarse. Se fija el nombre vigente antes de abrir la conexión a la base.
        TimeZone.setDefault(TimeZone.getTimeZone("America/Argentina/Buenos_Aires"));
        SpringApplication.run(Cu36Application.class, args);
    }
}
