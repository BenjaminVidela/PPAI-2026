package com.ppai.cu36.iterador;

/**
 * Interfaz IIterador del patrón Iterator (Gamma) para el CU36.
 */
public interface IIterador {

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: comprobarFiltro(filtro : Object[]) : boolean
     */
    boolean comprobarFiltro(Object[] filtro);

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: elementoActual() : Object
     */
    Object elementoActual();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: haFinalizado() : boolean
     */
    boolean haFinalizado();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: primero()
     */
    void primero();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: siguiente()
     */
    void siguiente();
}
