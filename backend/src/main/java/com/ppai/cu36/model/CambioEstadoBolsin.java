package com.ppai.cu36.model;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "cambio_estado_bolsin")
public class CambioEstadoBolsin {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fecha_hora_inicio", nullable = false)
    private LocalDateTime fechaHoraInicio;
    @Column(name = "fecha_hora_fin")
    private LocalDateTime fechaHoraFin;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "estado_id")
    private Estado estado;

    public CambioEstadoBolsin() {}

    public CambioEstadoBolsin(LocalDateTime fechaHoraInicio, Estado estado) {
        this.fechaHoraInicio = fechaHoraInicio;
        this.estado = estado;
    }

    /**
     * Clase: CambioEstadoBolsin | Mensaje del diagrama de secuencia: *esEstadoActual()
     */
    public boolean esEstadoActual() {
        return fechaHoraFin == null;
    }

    /**
     * Clase: CambioEstadoBolsin | Mensaje del diagrama de secuencia: sosEnviado()
     */
    public boolean sosEnviado() {
        return estado != null && estado.sosEnviado();
    }

    public Long getId() { return id; }
    public LocalDateTime getFechaHoraInicio() { return fechaHoraInicio; }
    public LocalDateTime getFechaHoraFin() { return fechaHoraFin; }
    public Estado getEstado() { return estado; }

    public void setFechaHoraFin(LocalDateTime fechaHoraFin) { this.fechaHoraFin = fechaHoraFin; }
    public void setEstado(Estado estado) { this.estado = estado; }
}
