document.addEventListener("DOMContentLoaded", () => {

    //para el modo oscuro/claro
    const boton_modo = document.getElementById('btn-modo');
    const body = document.body;
    let oscuro = localStorage.getItem("modoOscuro") === "true";

    if (oscuro) {
        body.classList.add("dark-mode");
    }

    if (boton_modo) {
        boton_modo.addEventListener("click", () => {
            body.classList.toggle("dark-mode");
            oscuro = body.classList.contains("dark-mode");
            localStorage.setItem("modoOscuro", oscuro);
        });
    }

    //para el formulario de contacto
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

    //para lo de mostrar proyectos(con json), el buscador y filtrado (ambos con tomselect) todo con ajax
    const contenedor = document.querySelector('#div-projects .div-row');
    const inputBuscar = document.querySelector('#buscar');
    const inputFiltro = document.querySelector('#filtro');
    let todosLosProyectos = [];

    async function cargarProyectos() {//funcion que hace la carga asincrona de los proyectos en general, tipo el grid con la informacion
        try {
            const respuesta = await fetch('./proyectos.json');

            if (!respuesta.ok) {
                throw new Error(`Error HTTP: ${respuesta.status}`);
            }

            todosLosProyectos = await respuesta.json();
            renderizarProyectos(todosLosProyectos);

            if (inputBuscar || inputFiltro) {
                inicializarBuscadores(todosLosProyectos);
            }
        } catch (error) {
            console.error('Error al cargar proyectos.json:', error);
            contenedor.innerHTML = '<p>No se pudieron cargar los proyectos en este momento.</p>';
        }
    }

    function inicializarBuscadores(proyectos) { //funcion que inicializa el buscador y el filtro x tecnologia
        const opcionesProyectos = proyectos.map((p) => ({ //se traen las opciones desde el json
            valor: p.titulo,
            texto: p.titulo
        }));

        const tecnologiasUnicas = new Set(); //new para las tecnologias
        proyectos.forEach((p) => {  //por cada proyecto saco la tecnologia sin repetir y la pongo en ese arreglo
            p.tecnologias.forEach((tech) => tecnologiasUnicas.add(tech));
        });

        const opcionesTecnologias = Array.from(tecnologiasUnicas).map((tech) => ({ //se traen las tecnologias de las que se armaron recien
            valor: tech,
            texto: tech
        }));

        let selectProyecto = null;
        let selectTecnologia = null;

        if (inputBuscar) { //inicializacion del tom select del buscador
            selectProyecto = new TomSelect('#buscar', {
                options: opcionesProyectos,
                valueField: 'valor',
                labelField: 'texto',
                searchField: 'texto',
                plugins: ['clear_button'],
                create: false,
                maxItems: 1,
                placeholder: '⌕ Buscar proyecto',
                onChange: function (valorSeleccionado) { //para cuando cambien las opciones
                    if (!valorSeleccionado) { //si no hay nada seleccionado se corta
                        renderizarProyectos(todosLosProyectos);
                        return;
                    }

                    if (selectTecnologia) selectTecnologia.clear(true);

                    const termino = valorSeleccionado.toLowerCase();
                    const filtrados = todosLosProyectos.filter( //filtro del buscado que coincida con lo que se pide
                        (p) => p.titulo.toLowerCase() === termino
                    );
                    renderizarProyectos(filtrados);
                }
            });
        }

        if (inputFiltro) { //inicializacion del tom select de filtro x tecnologia
            selectTecnologia = new TomSelect('#filtro', {
                options: opcionesTecnologias,
                valueField: 'valor',
                labelField: 'texto',
                searchField: 'texto',
                plugins: ['clear_button'],
                create: false,
                maxItems: 1,
                placeholder: '⏷ Seleccionar tecnología',
                onChange: function (valorSeleccionado) { //cuando se cambien las opciones
                    if (!valorSeleccionado) {
                        renderizarProyectos(todosLosProyectos);
                        return;
                    }

                    if (selectProyecto) selectProyecto.clear(true);

                    const termino = valorSeleccionado.toLowerCase();
                    const filtradas = todosLosProyectos.filter((p) => //se fitlran las tecnologias que coincidan con lo buscado
                        p.tecnologias.some((t) => t.toLowerCase() === termino)
                    );
                    renderizarProyectos(filtradas);
                }
            });
        }
    }

    function renderizarProyectos(proyectos) {
        contenedor.innerHTML = '';
        const limiteTags = 6;

        proyectos.forEach((proyecto) => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'div-p';

            const tagsHTML = proyecto.tecnologias
                .map((tech, index) => {
                    const claseOculto = index >= limiteTags ? ' oculto' : '';
                    return `<span class="tag${claseOculto}">${tech}</span>`;
                })
                .join('');
            //esto es para lo de ocultar tecnologias si son mas de X cantidad
            const botonVerMasHTML = proyecto.tecnologias.length > limiteTags
                ? `<button type="button" class="btn-ver-mas-tags">Ver más</button>`
                : '';

            const enlaceHTML = proyecto.link
                ? `<a href="${proyecto.link}" target="_blank" rel="noopener noreferrer"><button class="btn-li">Ver proyecto</button></a>`
                : '';

            tarjeta.innerHTML = `
                <img src="${proyecto.imagen}" alt="Captura de ${proyecto.titulo}" loading="lazy" />
                <div class="contenido">
                    <h2>${proyecto.titulo}</h2>
                    <p>${proyecto.descripcion}</p>
                    <div class="tags">
                        ${tagsHTML}
                        ${botonVerMasHTML}
                    </div>
                    <div class="enlaces">
                        ${enlaceHTML}
                    </div>
                </div>
            `;

            const btnVerMas = tarjeta.querySelector('.btn-ver-mas-tags');
            if (btnVerMas) {
                let expandido = false;
                const tagsDeEstaTarjeta = tarjeta.querySelectorAll('.tag');

                btnVerMas.addEventListener('click', () => {
                    expandido = !expandido;

                    tagsDeEstaTarjeta.forEach((tag, index) => {
                        if (index >= limiteTags) {
                            tag.classList.toggle('oculto', !expandido);
                        }
                    });

                    btnVerMas.textContent = expandido ? 'Ver menos' : 'Ver más';
                });
            }

            contenedor.appendChild(tarjeta);
        });
    }

    if (contenedor) { //si existe ese elemento se llama a la funcion que hace el fetch y esa llama a las demás funciones de busqueda/filtro y renderizacion de las tarjetas
        cargarProyectos();
    }


    //para lo de mostrar el msj cuando se cambia de ventana
    const tituloOriginal = document.title;

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            document.title = "Portfolio hecho por:";
        } else {
            document.title = tituloOriginal;
        }
    });

});