package com.ppai.cu36.control;

import com.ppai.cu36.boundary.GPSTrackerXTR4500L;
import com.ppai.cu36.boundary.GoogleMapsBoundary;
import com.ppai.cu36.dto.BolsinDTO;
import com.ppai.cu36.dto.BolsinLocalizacion;
import com.ppai.cu36.dto.ConsultaSeguimientoResponse;
import com.ppai.cu36.iterador.IAgregado;
import com.ppai.cu36.iterador.IIterador;
import com.ppai.cu36.iterador.IteradorBolsines;
import com.ppai.cu36.model.*;
import com.ppai.cu36.repository.DataRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class GestorSeguimiento implements IAgregado {

    @Autowired
    private DataRepository dataRepository;

    @Autowired
    private GPSTrackerXTR4500L gpsTracker;

    @Autowired
    private GoogleMapsBoundary googleMaps;

    private Bolsin[] bolsin;
    private List<Bolsin> bolsinesEnviados;
    private Bolsin bolsinSeleccionado;
    private ComisionMedica CMDestino;
    private ComisionMedica CMOrigen;
    private String fechaHoraActual;
    private String nombreCMUsuarioLogueado;
    private int numeroBolsin;
    // Nota: en el diagrama figura como String, se conserva int para mantener compatibilidad con DTO y frontend
    private int numeroPrecinto;
    private List<BolsinLocalizacion> posicionBolsin;

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia: opcionConsultarSeguimiento() -> crearConsultaSeguimiento()
     */
    public ConsultaSeguimientoResponse crearConsultaSeguimiento() {
        limpiarEstado();
        this.nombreCMUsuarioLogueado = buscarNombreCMUsuarioOrigen();
        if (this.nombreCMUsuarioLogueado == null) {
            return new ConsultaSeguimientoResponse("No hay sesión activa.");
        }

        this.CMOrigen = buscarBolsinCMOrigen();
        buscarBolsinesEnviados();

        if (this.bolsinesEnviados.isEmpty()) {
            ConsultaSeguimientoResponse resp = new ConsultaSeguimientoResponse();
            resp.setNombreCMUsuarioLogueado(this.nombreCMUsuarioLogueado);
            resp.setNombreUsuarioLogueado(buscarNombreUsuarioLogueado());
            resp.setMensaje("No hay bolsines en estado Enviado para su comisión.");
            resp.setBolsines(new ArrayList<>());
            return resp;
        }

        List<Integer> numeros = new ArrayList<>();
        for (Bolsin b : this.bolsinesEnviados) {
            numeros.add(b.getNumeroBolsin());
        }

        String codigoCMOrigen = this.CMOrigen != null ? this.CMOrigen.getCodigo() : null;
        this.posicionBolsin = obtenerDatosLocalizacionBolsines(numeros, codigoCMOrigen);
        this.posicionBolsin = obtenerMapa(this.posicionBolsin);

        List<BolsinDTO> dtos = armarBolsinDTOs(this.bolsinesEnviados, this.posicionBolsin);

        ConsultaSeguimientoResponse response = new ConsultaSeguimientoResponse();
        response.setNombreCMUsuarioLogueado(this.nombreCMUsuarioLogueado);
        response.setNombreUsuarioLogueado(buscarNombreUsuarioLogueado());
        response.setBolsines(dtos);
        return response;
    }

    /**
     * Clase: GestorSeguimiento (IAgregado) | Mensaje del diagrama de secuencia: crearIterador() : IIterador
     */
    @Override
    public IIterador crearIterador() {
        this.bolsin = dataRepository.getAllBolsines().toArray(new Bolsin[0]);
        Object[] filtros = { this.CMOrigen };
        return new IteradorBolsines(filtros, this.bolsin);
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia: buscarBolsinesEnviados()
     */
    public void buscarBolsinesEnviados() {
        this.bolsinesEnviados = new ArrayList<>();
        IIterador iterador = crearIterador();
        iterador.primero();
        while (!iterador.haTerminado()) {
            Bolsin b = (Bolsin) iterador.elementoActual();
            if (b != null) {
                this.bolsinesEnviados.add(b);
                this.numeroPrecinto = b.getNumeroPrecinto();
                this.numeroBolsin = b.getNumeroBolsin();
                this.CMDestino = b.obtenerCMDestino();
            }
            iterador.siguiente();
        }
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: tomarSeleccionBolsin()
     */
    public ConsultaSeguimientoResponse tomarSeleccionBolsin(int numeroBolsin) {
        this.bolsinSeleccionado = dataRepository.getBolsinPorNumero(numeroBolsin);
        if (this.bolsinSeleccionado == null) {
            return new ConsultaSeguimientoResponse("Bolsín no encontrado.");
        }

        this.numeroBolsin = this.bolsinSeleccionado.getNumeroBolsin();
        this.numeroPrecinto = this.bolsinSeleccionado.getNumeroPrecinto();
        this.CMDestino = this.bolsinSeleccionado.obtenerCMDestino();

        enviarEmail();

        ConsultaSeguimientoResponse response = new ConsultaSeguimientoResponse();
        response.setMensaje("¿Desea notificar al GCM destino la ubicación del bolsín?");

        BolsinDTO dto = new BolsinDTO();
        dto.setNumeroBolsin(this.numeroBolsin);
        dto.setNumeroPrecinto(this.numeroPrecinto);
        if (this.CMDestino != null) {
            dto.setCmDestinoNombre(this.CMDestino.getNombre());
        }
        response.setBolsines(List.of(dto));
        return response;
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: tomarConfirmacionEmail()
     */
    public ConsultaSeguimientoResponse tomarConfirmacionEmail(int numeroBolsin, boolean confirma) {
        ConsultaSeguimientoResponse response = new ConsultaSeguimientoResponse();

        if (!confirma) {
            response.setMensaje("Consulta de seguimiento finalizada.");
            finCU();
            return response;
        }

        String emailDestino = buscarDireccionCorreo(numeroBolsin);
        getFechaHoraActual();
        String resultado = llamarCUNotificarUbicacionDeBolsin(emailDestino, this.fechaHoraActual);

        response.setMensaje(resultado);
        finCU();
        return response;
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia: buscarNombreCMUsuarioOrigen()
     */
    private String buscarNombreCMUsuarioOrigen() {
        Sesion sesion = Sesion.getInstancia();
        if (sesion == null) return null;

        Usuario usuario = sesion.buscarUsuarioLogueado();
        if (usuario == null) return null;

        Empleado empleado = usuario.obtenerEmpleado();
        if (empleado == null || empleado.obtenerCM() == null) return null;

        return empleado.obtenerCM().getNombre();
    }

    /**
     * Clase: GestorSeguimiento | Auxiliar del análisis: obtiene la ComisionMedica de origen del usuario logueado
     */
    private ComisionMedica buscarBolsinCMOrigen() {
        Sesion sesion = Sesion.getInstancia();
        if (sesion == null) return null;
        Usuario usuario = sesion.buscarUsuarioLogueado();
        if (usuario == null) return null;
        Empleado empleado = usuario.obtenerEmpleado();
        if (empleado == null) return null;
        return empleado.obtenerCM();
    }

    /**
     * Clase: GestorSeguimiento | Auxiliar del análisis: obtiene el username del usuario logueado
     */
    private String buscarNombreUsuarioLogueado() {
        Sesion sesion = Sesion.getInstancia();
        if (sesion == null) return null;
        Usuario usuario = sesion.buscarUsuarioLogueado();
        if (usuario == null) return null;
        return usuario.getNombre();
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia: obtenerDatosLocalizacionBolsines()
     */
    private List<BolsinLocalizacion> obtenerDatosLocalizacionBolsines(List<Integer> numeros, String codigoCMOrigen) {
        try {
            return gpsTracker.getBolsinLocation(numeros, codigoCMOrigen);
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: obtenerMapa()
     */
    private List<BolsinLocalizacion> obtenerMapa(List<BolsinLocalizacion> localizaciones) {
        return googleMaps.solicitarPosicionBolsinesEnMapa(localizaciones);
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: enviarEmail()
     */
    private void enviarEmail() {
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: llamarCUNotificarUbicacionDeBolsin()
     */
    private String llamarCUNotificarUbicacionDeBolsin(String emailDestino, String fechaHora) {
        if (emailDestino != null) {
            return "Notificación preparada para: " + emailDestino + " | Fecha: " + fechaHora;
        }
        return "No se encontró email del GCM destino. Consulta finalizada. | Fecha: " + fechaHora;
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: finCU()
     */
    private void finCU() {
    }

    /**
     * Método auxiliar de demostración (fuera del diagrama de secuencia del CU36).
     * Limpia el estado interno del gestor al cambiar de usuario en memoria o iniciar una nueva consulta.
     */
    public void limpiarEstado() {
        this.bolsin = null;
        this.bolsinesEnviados = new ArrayList<>();
        this.bolsinSeleccionado = null;
        this.CMDestino = null;
        this.CMOrigen = null;
        this.fechaHoraActual = null;
        this.nombreCMUsuarioLogueado = null;
        this.numeroBolsin = 0;
        this.numeroPrecinto = 0;
        this.posicionBolsin = null;
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: buscarDireccionCorreo()
     */
    private String buscarDireccionCorreo(int numeroBolsin) {
        Bolsin bolsin = dataRepository.getBolsinPorNumero(numeroBolsin);
        if (bolsin == null) return null;
        return bolsin.buscarDireccionCorreo();
    }

    /**
     * Clase: GestorSeguimiento | Mensaje del diagrama de secuencia del análisis: getFechaHoraActual()
     */
    private String getFechaHoraActual() {
        this.fechaHoraActual = LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss"));
        return this.fechaHoraActual;
    }

    private List<BolsinDTO> armarBolsinDTOs(List<Bolsin> bolsines, List<BolsinLocalizacion> localizaciones) {
        List<BolsinDTO> dtos = new ArrayList<>();
        for (Bolsin b : bolsines) {
            BolsinDTO dto = new BolsinDTO();
            dto.setNumeroBolsin(b.getNumeroBolsin());
            dto.setNumeroPrecinto(b.getNumeroPrecinto());
            if (b.getCmOrigen() != null) {
                dto.setCmOrigenNombre(b.getCmOrigen().getNombre());
            }
            if (b.obtenerCMDestino() != null) {
                dto.setCmDestinoNombre(b.obtenerCMDestino().getNombre());
            }
            localizaciones.stream()
                    .filter(l -> l.getNumeroBolsin() == b.getNumeroBolsin())
                    .findFirst()
                    .ifPresent(loc -> {
                        dto.setLatitud(loc.getLatitud());
                        dto.setLongitud(loc.getLongitud());
                        if (loc.getFechaHoraActualizacion() != null) {
                            dto.setFechaHoraActualizacion(
                                loc.getFechaHoraActualizacion()
                                   .format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss"))
                            );
                        }
                    });
            dtos.add(dto);
        }
        return dtos;
    }
}
