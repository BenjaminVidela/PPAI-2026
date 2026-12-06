package com.ppai.cu36.repository;

import com.ppai.cu36.model.ComisionMedica;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA de la entidad ComisionMedica (tabla "comision_medica").
 */
public interface ComisionMedicaRepository extends JpaRepository<ComisionMedica, Long> {
}
