package com.ppai.cu36.repository;

import com.ppai.cu36.model.Empleado;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA de la entidad Empleado (tabla "empleado").
 */
public interface EmpleadoRepository extends JpaRepository<Empleado, Long> {
}
