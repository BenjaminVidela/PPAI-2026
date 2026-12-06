package com.ppai.cu36.iterador;

/**
 * Interfaz IIterador del patrón Iterator (Gamma) para el CU36.
 */
public interface IIterador {

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: elementoActual() : Object
     */
    Object elementoActual();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: haTerminado() : boolean
     */
    boolean haTerminado();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: primero()
     */
    void primero();

    /**
     * Clase: IIterador | Mensaje del diagrama de secuencia: siguiente()
     */
    void siguiente();

    /**
     * Clase: IIterador | Operación del diagrama de clases: ultimo() : void
     */
    void ultimo();
}
