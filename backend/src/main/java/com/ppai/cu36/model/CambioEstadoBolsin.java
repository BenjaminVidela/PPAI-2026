package com.ppai.cu36.model;

import java.time.LocalDateTime;

public class CambioEstadoBolsin {

    private LocalDateTime fechaHoraInicio;
    private LocalDateTime fechaHoraFin;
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

    public LocalDateTime getFechaHoraInicio() { return fechaHoraInicio; }
    public LocalDateTime getFechaHoraFin() { return fechaHoraFin; }
    public Estado getEstado() { return estado; }

    public void setFechaHoraFin(LocalDateTime fechaHoraFin) { this.fechaHoraFin = fechaHoraFin; }
    public void setEstado(Estado estado) { this.estado = estado; }
}
