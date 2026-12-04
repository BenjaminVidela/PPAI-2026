package com.ppai.cu36.dto;

import com.ppai.cu36.model.ComisionMedica;
import com.ppai.cu36.model.Empleado;
import com.ppai.cu36.model.Rol;
import com.ppai.cu36.model.Usuario;

public class UsuarioDemoDTO {

    private String username;
    private String nombre;
    private String apellido;
    private String rolNombre;
    private String rolDescripcion;
    private String cmCodigo;
    private String cmNombre;

    public UsuarioDemoDTO() {}

    public UsuarioDemoDTO(String username, String nombre, String apellido,
                          String rolNombre, String rolDescripcion,
                          String cmCodigo, String cmNombre) {
        this.username = username;
        this.nombre = nombre;
        this.apellido = apellido;
        this.rolNombre = rolNombre;
        this.rolDescripcion = rolDescripcion;
        this.cmCodigo = cmCodigo;
        this.cmNombre = cmNombre;
    }

    public static UsuarioDemoDTO fromUsuario(Usuario usuario) {
        if (usuario == null) {
            return null;
        }
        Empleado emp = usuario.obtenerEmpleado();
        Rol rol = emp != null ? emp.getRol() : null;
        ComisionMedica cm = emp != null ? emp.obtenerCM() : null;

        return new UsuarioDemoDTO(
                usuario.getNombre(),
                emp != null ? emp.getNombre() : "",
                emp != null ? emp.getApellido() : "",
                rol != null ? rol.getNombre() : "",
                rol != null ? rol.getDescripcion() : "",
                cm != null ? cm.getCodigo() : "",
                cm != null ? cm.getNombre() : ""
        );
    }

    public String getUsername() { return username; }
    public String getNombre() { return nombre; }
    public String getApellido() { return apellido; }
    public String getRolNombre() { return rolNombre; }
    public String getRolDescripcion() { return rolDescripcion; }
    public String getCmCodigo() { return cmCodigo; }
    public String getCmNombre() { return cmNombre; }

    public void setUsername(String username) { this.username = username; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public void setApellido(String apellido) { this.apellido = apellido; }
    public void setRolNombre(String rolNombre) { this.rolNombre = rolNombre; }
    public void setRolDescripcion(String rolDescripcion) { this.rolDescripcion = rolDescripcion; }
    public void setCmCodigo(String cmCodigo) { this.cmCodigo = cmCodigo; }
    public void setCmNombre(String cmNombre) { this.cmNombre = cmNombre; }
}
