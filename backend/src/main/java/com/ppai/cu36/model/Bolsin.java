package com.ppai.cu36.model;

import java.time.LocalDate;
import java.util.List;

public class Bolsin {

    private LocalDate fecha;
    private int numeroBolsin;
    // Nota: en el diagrama de clases figura como String, se conserva int para mantener compatibilidad con DTO y frontend
    private int numeroPrecinto;
    private double peso;
    private ComisionMedica cmOrigen;
    private ComisionMedica cmDestino;
    private List<CambioEstadoBolsin> cambiosEstado;

    public Bolsin() {}

    public Bolsin(LocalDate fecha, int numeroBolsin, int numeroPrecinto, double peso,
                  ComisionMedica cmOrigen, ComisionMedica cmDestino,
                  List<CambioEstadoBolsin> cambiosEstado) {
        this.fecha = fecha;
        this.numeroBolsin = numeroBolsin;
        this.numeroPrecinto = numeroPrecinto;
        this.peso = peso;
        this.cmOrigen = cmOrigen;
        this.cmDestino = cmDestino;
        this.cambiosEstado = cambiosEstado;
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: sonTusParametros(cmOrigen) : boolean
     */
    public boolean sonTusParametros(ComisionMedica cmOrigen) {
        return esTuCMOrigen(cmOrigen) && estasEnviado();
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: esTuCMOrigen(cmOrigen)
     */
    public boolean esTuCMOrigen(ComisionMedica cm) {
        return cmOrigen != null
                && cm != null
                && cmOrigen.getCodigo() != null
                && cmOrigen.getCodigo().equals(cm.getCodigo());
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: estasEnviado()
     */
    public boolean estasEnviado() {
        if (cambiosEstado == null) {
            return false;
        }
        for (CambioEstadoBolsin ce : cambiosEstado) {
            if (ce.esEstadoActual()) {
                return ce.sosEnviado();
            }
        }
        return false;
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: obtenerCMDestino()
     */
    public ComisionMedica obtenerCMDestino() {
        return cmDestino;
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia del análisis: buscarDireccionCorreo()
     */
    public String buscarDireccionCorreo() {
        if (cmDestino == null) return null;
        Empleado gcm = cmDestino.buscarGerente();
        return gcm != null ? gcm.getEmail() : cmDestino.getEmail();
    }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: getNumeroBolsin()
     */
    public int getNumeroBolsin() { return numeroBolsin; }

    /**
     * Clase: Bolsin | Mensaje del diagrama de secuencia: getNumeroPrecinto()
     * Nota: en el diagrama devuelve String, se conserva int para no romper BolsinDTO ni el frontend.
     */
    public int getNumeroPrecinto() { return numeroPrecinto; }

    public LocalDate getFecha() { return fecha; }
    public double getPeso() { return peso; }
    public ComisionMedica getCmOrigen() { return cmOrigen; }
    public List<CambioEstadoBolsin> getCambiosEstado() { return cambiosEstado; }

    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    public void setNumeroBolsin(int numeroBolsin) { this.numeroBolsin = numeroBolsin; }
    public void setNumeroPrecinto(int numeroPrecinto) { this.numeroPrecinto = numeroPrecinto; }
    public void setPeso(double peso) { this.peso = peso; }
    public void setCmOrigen(ComisionMedica cmOrigen) { this.cmOrigen = cmOrigen; }
    public void setCmDestino(ComisionMedica cmDestino) { this.cmDestino = cmDestino; }
    public void setCambiosEstado(List<CambioEstadoBolsin> cambiosEstado) { this.cambiosEstado = cambiosEstado; }
}
