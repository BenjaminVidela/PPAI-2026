package com.ppai.cu36.repository;

import com.ppai.cu36.model.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA de la entidad Rol (tabla "rol").
 */
public interface RolRepository extends JpaRepository<Rol, Long> {
}
