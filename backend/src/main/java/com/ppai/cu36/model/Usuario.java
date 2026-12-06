package com.ppai.cu36.model;

import jakarta.persistence.*;

@Entity
@Table(name = "usuario")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // nombre de usuario (username)
    @Column(nullable = false, unique = true)
    private String nombre;
    private String contrasena;
    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "empleado_id")
    private Empleado empleado;

    public Usuario() {}

    public Usuario(String nombre, String contrasena, Empleado empleado) {
        this.nombre = nombre;
        this.contrasena = contrasena;
        this.empleado = empleado;
    }

    public Long getId() { return id; }

    public Empleado obtenerEmpleado() {
        return empleado;
    }

    public String getNombre() { return nombre; }
    public String getContrasena() { return contrasena; }
    public Empleado getEmpleado() { return empleado; }

    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setContrasena(String contrasena) { this.contrasena = contrasena; }
    public void setEmpleado(Empleado empleado) { this.empleado = empleado; }
}
