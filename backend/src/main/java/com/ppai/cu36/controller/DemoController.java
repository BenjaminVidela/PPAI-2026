package com.ppai.cu36.controller;

import com.ppai.cu36.control.GestorSeguimiento;
import com.ppai.cu36.dto.UsuarioDemoDTO;
import com.ppai.cu36.model.Sesion;
import com.ppai.cu36.model.Usuario;
import com.ppai.cu36.repository.DataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/demo")
@CrossOrigin(origins = "http://localhost:4200")
public class DemoController {

    @Autowired
    private DataRepository dataRepository;

    @Autowired
    private GestorSeguimiento gestorSeguimiento;

    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioDemoDTO>> listarUsuarios() {
        List<UsuarioDemoDTO> dtos = dataRepository.getAllUsuarios().stream()
                .map(UsuarioDemoDTO::fromUsuario)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/sesion")
    public ResponseEntity<UsuarioDemoDTO> obtenerSesionActual() {
        Sesion sesion = Sesion.getInstancia();
        if (sesion == null || sesion.buscarUsuarioLogueado() == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(UsuarioDemoDTO.fromUsuario(sesion.buscarUsuarioLogueado()));
    }

    @PostMapping("/login/{username}")
    public ResponseEntity<?> cambiarUsuarioJson(@PathVariable String username) {
        Usuario usuario = dataRepository.getUsuarioPorUsername(username);
        if (usuario == null) {
            return ResponseEntity.badRequest().body("Usuario no encontrado: " + username);
        }
        Sesion.iniciarSesion(usuario);
        gestorSeguimiento.limpiarEstado();
        return ResponseEntity.ok(UsuarioDemoDTO.fromUsuario(usuario));
    }

    @GetMapping("/login/{username}")
    public ResponseEntity<String> cambiarUsuario(@PathVariable String username) {
        Usuario usuario = dataRepository.getUsuarioPorUsername(username);
        if (usuario == null) {
            return ResponseEntity.badRequest().body("Usuario no encontrado: " + username);
        }
        Sesion.iniciarSesion(usuario);
        gestorSeguimiento.limpiarEstado();
        String cm = usuario.obtenerEmpleado().obtenerCM().getNombre();
        return ResponseEntity.ok("Sesión: " + username + " | CM: " + cm);
    }
}
