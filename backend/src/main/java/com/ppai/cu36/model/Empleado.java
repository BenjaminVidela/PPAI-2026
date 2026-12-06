package com.ppai.cu36.model;

import jakarta.persistence.*;

@Entity
@Table(name = "empleado")
public class Empleado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private String apellido;
    private String email;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "comision_medica_id")
    private ComisionMedica cm;
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rol_id")
    private Rol rol;

    public Empleado() {}

    public Empleado(String nombre, String apellido, String email, ComisionMedica cm, Rol rol) {
        this.nombre = nombre;
        this.apellido = apellido;
        this.email = email;
        this.cm = cm;
        this.rol = rol;
    }

    public Long getId() { return id; }

    public boolean sosGCM() {
        return rol != null && rol.esGCM();
    }

    public boolean esTuCM(String codigoCM) {
        return cm != null && cm.getCodigo().equals(codigoCM);
    }

    public ComisionMedica obtenerCM() { return cm; }
    public ComisionMedica getCM() { return cm; }
    public String mostrarCM() { return cm != null ? cm.getNombre() : ""; }
    public String getEmail() { return email; }
    public String getNombre() { return nombre; }
    public String getApellido() { return apellido; }
    public Rol getRol() { return rol; }

    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setApellido(String apellido) { this.apellido = apellido; }
    public void setEmail(String email) { this.email = email; }
    public void setCm(ComisionMedica cm) { this.cm = cm; }
    public void setRol(Rol rol) { this.rol = rol; }
}
