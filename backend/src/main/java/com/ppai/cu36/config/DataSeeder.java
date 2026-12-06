package com.ppai.cu36.config;

import com.ppai.cu36.model.*;
import com.ppai.cu36.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * Carga los datos de prueba en PostgreSQL la primera vez que arranca el backend
 * (si la tabla de bolsines está vacía) e inicia la sesión del usuario por defecto.
 * Son los mismos datos que antes estaban en memoria en DataRepository.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final String USUARIO_POR_DEFECTO = "jperez";

    private final BolsinRepository bolsinRepository;
    private final UsuarioRepository usuarioRepository;
    private final ComisionMedicaRepository comisionMedicaRepository;
    private final EmpleadoRepository empleadoRepository;
    private final RolRepository rolRepository;
    private final EstadoRepository estadoRepository;

    public DataSeeder(BolsinRepository bolsinRepository, UsuarioRepository usuarioRepository,
                      ComisionMedicaRepository comisionMedicaRepository, EmpleadoRepository empleadoRepository,
                      RolRepository rolRepository, EstadoRepository estadoRepository) {
        this.bolsinRepository = bolsinRepository;
        this.usuarioRepository = usuarioRepository;
        this.comisionMedicaRepository = comisionMedicaRepository;
        this.empleadoRepository = empleadoRepository;
        this.rolRepository = rolRepository;
        this.estadoRepository = estadoRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (bolsinRepository.count() == 0) {
            cargarDatosDePrueba();
        }
        usuarioRepository.findByNombre(USUARIO_POR_DEFECTO).ifPresent(Sesion::iniciarSesion);
    }

    private void cargarDatosDePrueba() {
        ComisionMedica cmBuenosAires = new ComisionMedica("CM01", "CM Buenos Aires Central", "cm01@organismo.gob.ar", "Av. Corrientes 1234, CABA", "011-4444-0001");
        ComisionMedica cmCordoba = new ComisionMedica("CM02", "CM Córdoba Capital", "cm02@organismo.gob.ar", "Bv. San Juan 456, Córdoba", "0351-4444-0002");
        ComisionMedica cmRosario = new ComisionMedica("CM03", "CM Rosario", "cm03@organismo.gob.ar", "San Martín 789, Rosario", "0341-4444-0003");
        ComisionMedica cmMendoza = new ComisionMedica("CM04", "CM Mendoza", "cm04@organismo.gob.ar", "Sarmiento 321, Mendoza", "0261-4444-0004");
        comisionMedicaRepository.saveAll(List.of(cmBuenosAires, cmCordoba, cmRosario, cmMendoza));

        Rol rolGCM = new Rol("GCM", "Gerente de Comisión Médica");
        Rol rolEB = new Rol("EB", "Encargado de Bolsines");
        rolRepository.saveAll(List.of(rolGCM, rolEB));

        Empleado gcmCordoba = new Empleado("Roberto", "Fernández", "rfernandez@organismo.gob.ar", cmCordoba, rolGCM);
        Empleado gcmRosario = new Empleado("Carla", "Méndez", "cmendez@organismo.gob.ar", cmRosario, rolGCM);
        Empleado gcmMendoza = new Empleado("Luis", "García", "lgarcia@organismo.gob.ar", cmMendoza, rolGCM);
        Empleado empBA = new Empleado("Juan", "Pérez", "jperez@organismo.gob.ar", cmBuenosAires, rolEB);
        Empleado gcmBA = new Empleado("María", "López", "mlopez@organismo.gob.ar", cmBuenosAires, rolGCM);
        empleadoRepository.saveAll(List.of(gcmCordoba, gcmRosario, gcmMendoza, empBA, gcmBA));

        usuarioRepository.saveAll(List.of(
                new Usuario("jperez", "1234", empBA),
                new Usuario("mlopez", "1234", gcmBA),
                new Usuario("rfernandez", "1234", gcmCordoba),
                new Usuario("cmendez", "1234", gcmRosario),
                new Usuario("lgarcia", "1234", gcmMendoza)));

        Estado estadoEnviado = estadoRepository.save(
                new Estado("Bolsin", "El bolsín fue retirado y está en tránsito", "Enviado"));

        bolsinRepository.saveAll(List.of(
                new Bolsin(LocalDate.now(), 1001, 55001, 320.5, cmBuenosAires, cmCordoba,
                        cambios(new CambioEstadoBolsin(LocalDateTime.now().minusHours(5), estadoEnviado))),
                new Bolsin(LocalDate.now(), 1002, 55002, 415.0, cmBuenosAires, cmRosario,
                        cambios(new CambioEstadoBolsin(LocalDateTime.now().minusHours(3), estadoEnviado))),
                new Bolsin(LocalDate.now().minusDays(1), 1003, 55003, 180.0, cmBuenosAires, cmMendoza,
                        cambios(new CambioEstadoBolsin(LocalDateTime.now().minusHours(8), estadoEnviado))),
                new Bolsin(LocalDate.now(), 1004, 55004, 250.0, cmCordoba, cmBuenosAires,
                        cambios(new CambioEstadoBolsin(LocalDateTime.now().minusHours(2), estadoEnviado)))));
    }

    private static List<CambioEstadoBolsin> cambios(CambioEstadoBolsin... items) {
        return new ArrayList<>(List.of(items));
    }
}
