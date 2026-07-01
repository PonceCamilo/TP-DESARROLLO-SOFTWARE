import React from 'react';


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
