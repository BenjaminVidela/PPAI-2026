package com.ppai.cu36.iterador;

import com.ppai.cu36.model.Bolsin;
import com.ppai.cu36.model.ComisionMedica;

/**
 * Iterador concreto IteradorBolsin del patrón Iterator (Gamma) para el CU36.
 */
public class IteradorBolsin implements IIterador {

    private Bolsin[] bolsines;
    private Object[] filtros;
    private int posicionActual;

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: new(filtros : Object[], bolsines : Bolsin[])
     */
    public IteradorBolsin(Object[] filtros, Bolsin[] bolsines) {
        this.filtros = filtros;
        this.bolsines = bolsines != null ? bolsines : new Bolsin[0];
        this.posicionActual = 0;
    }

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: comprobarFiltro(filtro : Object[]) : boolean
     */
    @Override
    public boolean comprobarFiltro(Object[] filtro) {
        if (bolsines == null || posicionActual < 0 || posicionActual >= bolsines.length) {
            return false;
        }
        Bolsin actual = bolsines[posicionActual];
        if (actual == null) {
            return false;
        }
        ComisionMedica cm = (filtro != null && filtro.length > 0 && filtro[0] instanceof ComisionMedica)
                ? (ComisionMedica) filtro[0]
                : null;
        return actual.esTuCMOrigen(cm) && actual.buscarBolsinesEnviados();
    }

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: elementoActual() : Object
     */
    @Override
    public Object elementoActual() {
        if (bolsines != null && posicionActual >= 0 && posicionActual < bolsines.length && comprobarFiltro(filtros)) {
            return bolsines[posicionActual];
        }
        return null;
    }

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: haFinalizado() : boolean
     */
    @Override
    public boolean haFinalizado() {
        return bolsines == null || posicionActual >= bolsines.length;
    }

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: primero()
     */
    @Override
    public void primero() {
        this.posicionActual = 0;
    }

    /**
     * Clase: IteradorBolsin | Mensaje del diagrama de secuencia: siguiente()
     */
    @Override
    public void siguiente() {
        this.posicionActual++;
    }
}
