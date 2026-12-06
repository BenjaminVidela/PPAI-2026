package com.ppai.cu36.repository;

import com.ppai.cu36.model.Bolsin;
import com.ppai.cu36.model.Usuario;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.List;

/**
 * Punto de acceso a los datos que usan el GestorSeguimiento y los controladores.
 * Antes tenía los datos en memoria; ahora delega en los repositorios JPA,
 * que leen y escriben en la base de datos PostgreSQL.
 * Los datos de prueba se cargan en {@link com.ppai.cu36.config.DataSeeder}.
 */
@Repository
public class DataRepository {

    private final BolsinRepository bolsinRepository;
    private final UsuarioRepository usuarioRepository;

    public DataRepository(BolsinRepository bolsinRepository, UsuarioRepository usuarioRepository) {
        this.bolsinRepository = bolsinRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<Bolsin> getAllBolsines() {
        return bolsinRepository.findAll();
    }

    public List<Bolsin> getBolsinesEnviadosPorCM(String codigoCM) {
        List<Bolsin> resultado = new ArrayList<>();
        for (Bolsin b : bolsinRepository.findAll()) {
            if (b.getCmOrigen() != null && b.getCmOrigen().getCodigo().equals(codigoCM) && b.estasEnviado()) {
                resultado.add(b);
            }
        }
        return resultado;
    }

    public Bolsin getBolsinPorNumero(int numeroBolsin) {
        return bolsinRepository.findByNumeroBolsin(numeroBolsin).orElse(null);
    }

    public Usuario getUsuarioPorUsername(String username) {
        return usuarioRepository.findByNombre(username).orElse(null);
    }

    public List<Usuario> getAllUsuarios() {
        return usuarioRepository.findAll();
    }
}
