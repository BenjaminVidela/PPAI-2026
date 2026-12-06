package com.ppai.cu36.repository;

import com.ppai.cu36.model.Bolsin;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Repositorio JPA de la entidad Bolsin (tabla "bolsin").
 */
public interface BolsinRepository extends JpaRepository<Bolsin, Long> {

    Optional<Bolsin> findByNumeroBolsin(int numeroBolsin);
}
