export const guardarSesion = ({ token, usuario }) => {
    localStorage.setItem("authToken", token);
    localStorage.setItem("username", usuario.nombreUsuario);
    localStorage.setItem("usuario", JSON.stringify(usuario));
};

export const obtenerUsuario = () => {
    const data = localStorage.getItem("usuario");
    return data ? JSON.parse(data) : null;
};

export const cerrarSesion = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("username");
    localStorage.removeItem("usuario");
};

export const haySesionActiva = () => !!localStorage.getItem("authToken");