document.addEventListener("DOMContentLoaded", () => {

    const boton_modo = document.getElementById('btn-modo');
    const body = document.body;
    const titulo = document.querySelector('h1');
    let oscuro = localStorage.getItem("modoOscuro") === "true";

    if (oscuro) {
        body.style.backgroundColor = "rgb(34, 1, 34)";
        body.style.color = "white";
        if (titulo) titulo.style.color = "white";
    } else {
        body.style.backgroundColor = "#FFF9FF";
        body.style.color = "rgb(34, 1, 34)";
        if (titulo) titulo.style.color = "rgb(34, 1, 34)";
    }

    if (boton_modo) {
        boton_modo.addEventListener("click", cambiarModo);
    }

    function cambiarModo() {
        if (!oscuro) {
            body.style.backgroundColor = "rgb(34, 1, 34)";
            body.style.color = "white";
            if (titulo) titulo.style.color = "white";
            oscuro = true;
        } else {
            body.style.backgroundColor = "#FFF9FF";
            body.style.color = "rgb(34, 1, 34)";
            if (titulo) titulo.style.color = "rgb(34, 1, 34)";
            oscuro = false;
        }

        localStorage.setItem("modoOscuro", oscuro);
    }


    // para el form (solo se ejecuta si existe un formulario en la página)
    let form = document.querySelector('#formulario');
    if (form) {
        let name = document.querySelector('#name');
        let email = document.querySelector('#email');
        let msg = document.querySelector('#msg');
        let lastname = document.querySelector('#lastname');
        let error = document.querySelector('#error');

        form.addEventListener('submit', function (e) {
            error.textContent = "";
            let rta = 0;

            if (name && email && msg && lastname) {
                let nombre = name.value.trim();
                let apellido = lastname.value.trim();
                let correo = email.value.trim();
                let msj = msg.value.trim();

                if (nombre === '') rta += 1;
                if (apellido === '') rta += 1;
                if (msj === '') rta += 1;
                if (correo === '') rta += 1;

                if (rta > 0) {
                    e.preventDefault();
                    error.textContent = "Error! Campo/s vacio/s.";
                }
            }
        });
    }

    // para los proyectos (solo se ejecuta si existe el contenedor)
    const contenedor = document.querySelector('#div-projects .div-row');

    async function cargarProyectos() {
        try {
            const respuesta = await fetch('./proyectos.json');

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            const proyectos = await respuesta.json();
            renderizarProyectos(proyectos);
        } catch (error) {
            console.error('Error al cargar proyectos.json:', error);
            contenedor.innerHTML = '<p>No se pudieron cargar los proyectos en este momento.</p>';
        }
    }

    function renderizarProyectos(proyectos) {
        contenedor.innerHTML = '';

        proyectos.forEach((proyecto) => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'div-p';

            const tagsHTML = proyecto.tecnologias
                .map((tech) => `<span class="tag">${tech}</span>`)
                .join('');

            const enlaceHTML = proyecto.link
                ? `<a href="${proyecto.link}" target="_blank" rel="noopener noreferrer"><button class="btn-li">Ver proyecto</button></a>`
                : '';

            tarjeta.innerHTML = `
            <img src="${proyecto.imagen}" alt="Captura de ${proyecto.titulo}" loading="lazy" />
            <div class="contenido">
                <h2>${proyecto.titulo}</h2>
                <p>${proyecto.descripcion}</p>
                <div class="tags">${tagsHTML}</div>
                <div class="enlaces">
                    ${enlaceHTML}
                </div>
            </div>
        `;

            contenedor.appendChild(tarjeta);
        });
    }

    if (contenedor) {
        cargarProyectos();
    }


    ////para el cartel del title cuando se cambia la ventana
    const tituloOriginal = document.title;

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            document.title = "Portfolio hecho por:";
        } else {
            document.title = tituloOriginal;
        }
    });


    //para el buscador de proyectos
    

});