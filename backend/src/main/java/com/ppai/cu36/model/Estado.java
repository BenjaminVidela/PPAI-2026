package com.ppai.cu36.model;

import jakarta.persistence.*;

@Entity
@Table(name = "estado")
public class Estado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String ambito;
    private String descripcion;
    @Column(nullable = false)
    private String nombre;

    public Estado() {}

    public Estado(String ambito, String descripcion, String nombre) {
        this.ambito = ambito;
        this.descripcion = descripcion;
        this.nombre = nombre;
    }

    /**
     * Clase: Estado | Mensaje del diagrama de secuencia: sosEnviado() (delegado desde CambioEstadoBolsin)
     */
    public boolean sosEnviado() {
        return "Enviado".equalsIgnoreCase(nombre);
    }

    public Long getId() { return id; }
    public String getAmbito() { return ambito; }
    public String getDescripcion() { return descripcion; }
    public String getNombre() { return nombre; }

    public void setAmbito(String ambito) { this.ambito = ambito; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public void setNombre(String nombre) { this.nombre = nombre; }
}
