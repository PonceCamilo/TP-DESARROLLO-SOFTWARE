import React from 'react';

/**
 * Encabezado genérico de pantalla: título + subtítulo opcional.
 * Antes cada feature (MisTurnos, Sedes, Historial, Notificaciones, etc.)
 * repetía el mismo bloque <header><h2/><p/></header> a mano.
 *
 * No define estilos propios: recibe la clase CSS que ya tenía cada
 * pantalla (className) para no tener que tocar ningún .css existente.
 *
 * - `nivel` permite elegir el tag del título (algunas pantallas usan h1/h3).
 * - `textoClassName` es para casos como Disponibilidades, donde el título
 *   y el subtítulo van envueltos en un div propio junto a un botón de acción.
 * - `subtituloClassName` es para casos como MiPlan, donde el <p> tiene su
 *   propia clase además de la del header.
 * - `actions` es un slot opcional para contenido a la derecha del título
 *   (por ejemplo, el botón "Nueva disponibilidad").
 */
export default function PageHeader({
    titulo,
    subtitulo,
    nivel = 'h2',
    className = '',
    textoClassName = '',
    subtituloClassName = '',
    actions = null,
}) {
    const Titulo = nivel;

    const contenido = (
        <>
            <Titulo>{titulo}</Titulo>
            {subtitulo && <p className={subtituloClassName || undefined}>{subtitulo}</p>}
        </>
    );

    return (
        <header className={className}>
            {textoClassName ? <div className={textoClassName}>{contenido}</div> : contenido}
            {actions}
        </header>
    );
}
