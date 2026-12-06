package com.ppai.cu36.iterador;

import com.ppai.cu36.model.Bolsin;
import com.ppai.cu36.model.ComisionMedica;

/**
 * Iterador concreto IteradorBolsines del patrón Iterator (Gamma) para el CU36.
 */
public class IteradorBolsines implements IIterador {

    private Bolsin[] lista;
    private Object[] filtros;
    private int posicionActual;

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: new(filtros : Object[], bolsines : Bolsin[])
     */
    public IteradorBolsines(Object[] filtros, Bolsin[] bolsines) {
        this.filtros = filtros;
        this.lista = bolsines != null ? bolsines : new Bolsin[0];
        this.posicionActual = 0;
    }

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: aplicarFiltros()
     */
    public boolean aplicarFiltros() {
        if (lista == null || posicionActual < 0 || posicionActual >= lista.length) {
            return false;
        }
        Bolsin actual = lista[posicionActual];
        if (actual == null) {
            return false;
        }
        ComisionMedica cmOrigen = (filtros != null && filtros.length > 0 && filtros[0] instanceof ComisionMedica)
                ? (ComisionMedica) filtros[0]
                : null;
        return actual.sonTusParametros(cmOrigen);
    }

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: elementoActual() : Object
     */
    @Override
    public Object elementoActual() {
        if (lista != null && posicionActual >= 0 && posicionActual < lista.length && aplicarFiltros()) {
            return lista[posicionActual];
        }
        return null;
    }

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: haTerminado() : boolean
     */
    @Override
    public boolean haTerminado() {
        return lista == null || posicionActual >= lista.length;
    }

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: primero()
     */
    @Override
    public void primero() {
        this.posicionActual = 0;
    }

    /**
     * Clase: IteradorBolsines | Mensaje del diagrama de secuencia: siguiente()
     */
    @Override
    public void siguiente() {
        this.posicionActual++;
    }

    /**
     * Clase: IteradorBolsines | Operación del diagrama de clases: ultimo() : void
     */
    @Override
    public void ultimo() {
        this.posicionActual = lista.length - 1;
    }
}
