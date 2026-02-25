function mostrarPaso(paso) {
    const pasos = document.querySelectorAll('.paso');
    pasos.forEach(p => p.style.display = 'none');
    switch (paso) {
        case 1:
            pasos[0].style.display = 'block';
            break;
        case 2:
            const nombreOrgInput = document.getElementById('nombreOrg');
            const quieroParticipar = document.getElementById('exampleCheck1').checked;
            if(quieroParticipar && nombreOrgInput.value.trim() !== "") {
                let participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
                if(!participantes.includes(nombreOrgInput.value.trim())) {
                    participantes.unshift(nombreOrgInput.value.trim());
                    localStorage.setItem('listaParticipantes', JSON.stringify(participantes));
                }
            }
            pasos[1].style.display = 'block';
            renderizarLista();
            break;
        case 3:
            pasos[2].style.display = 'block';
            break;
        case 4:
            pasos[3].style.display = 'block';
            break;
        case 5:
            pasos[4].style.display = 'block';
            generarBotonesFecha();
            break;
        case 6:
            pasos[5].style.display = 'block';
            break;
        case 7:
            pasos[6].style.display = 'block';
            GenerarRecibo();
            break;
        case 8:
            pasos[7].style.display = 'block';
            CreadorDeSorteo();
        default:
            console.error("El paso no existe");
    }
}

function agregarNombre() {
    const nombreInput = document.getElementById('nombrePart');
    const nombre = nombreInput.value.trim();
    if (nombre === "") return;

    let participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
    participantes.push(nombre);
    localStorage.setItem('listaParticipantes', JSON.stringify(participantes));
    nombreInput.value = '';
    renderizarLista();
}

function renderizarLista() {
    const contenedor = document.getElementById('listaVisual');
    const participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
    contenedor.innerHTML = '';
    participantes.forEach((nombre, index) => {
        const span = document.createElement('span');
        span.className = 'badge d-flex align-items-center p-2';
        span.style.backgroundColor = 'rgb(255, 255, 255)';
        span.innerHTML = `
        ${nombre} 
        <button type="button" class="btn-close ms-2" aria-label="Close" style="font-size: 0.5rem" onclick="eliminarParticipante(${index})"></button>`;
        contenedor.appendChild(span);
    });
}

function eliminarParticipante(index) {
    let participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
    participantes.splice(index, 1);
    localStorage.setItem('listaParticipantes', JSON.stringify(participantes));
    renderizarLista();
}

function gestionarExclusiones(mostrar) {
    const contenedor = document.getElementById('contenedorExclusiones');
    const btnContinuar = document.getElementById('btnContinuarPaso3');
    if (!btnContinuar) return;
    if (mostrar) {
        contenedor.style.display = 'block';
        btnContinuar.disabled = true;
        renderizarConfiguracionExclusiones();
    } else {
        contenedor.style.display = 'none';
        btnContinuar.disabled = false;
        localStorage.removeItem('reglasExclusion');
    }
}

function renderizarConfiguracionExclusiones() {
    const listaReglas = document.getElementById('listaReglasExclusion');
    const participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
    
    listaReglas.innerHTML = ''; 

    participantes.forEach((persona, index) => {
        const div = document.createElement('div');
        div.className = 'mb-3 p-2 border rounded bg-light text-dark';
        
        let opcionesCheckboxes = participantes
            .filter(p => p !== persona) 
            .map(p => `
                <div class="form-check">
                    <input class="form-check-input check-exclusion" type="checkbox" 
                        value="${p}" 
                        data-sujeto="${persona}" 
                        id="check-${persona}-${p}">
                    <label class="form-check-label" for="check-${persona}-${p}">
                        ${p}
                    </label>
                </div>
            `).join('');
        div.innerHTML = `
            <label class="form-label"><strong>${persona}</strong> no puede regalar a:</label>
            <div class="d-flex flex-wrap gap-3">
                ${opcionesCheckboxes || '<small class="text-muted">No hay otros participantes</small>'}
            </div>
        `;
        listaReglas.appendChild(div);
    });
}

function finalizarConfiguracion() {
    const checkboxes = document.querySelectorAll('.check-exclusion');
    let reglasExclusion = {};

    checkboxes.forEach(check => {
        if(check.checked){
            const sujeto = check.getAttribute('data-sujeto');
            const excluido = check.value;

            if(!reglasExclusion[sujeto]){
                reglasExclusion[sujeto] = [];
            }
            reglasExclusion[sujeto].push(excluido);
        }
    });

    localStorage.setItem('reglasExclusion', JSON.stringify(reglasExclusion));
    Swal.fire({
        title: '¡Configuración guardada!',
        text: 'Ya puedes realizar el sorteo.',
        icon: 'success',
        confirmButtonText: 'Genial',
        confirmButtonColor: '#947ea8', 
    });
    const btn = document.getElementById('btnContinuarPaso3');
    if(btn) btn.disabled = false;
}

function allowDrop(ev) {
    ev.preventDefault();
    document.getElementById('dropZone').style.backgroundColor = "rgba(255,255,255,0.2)";
}

function drag(ev) {
    ev.dataTransfer.setData("text", ev.target.innerText);
}


document.addEventListener('DOMContentLoaded', () => {
    const festividadInput = document.getElementById('festividadInput');
    
    festividadInput?.addEventListener('input', (e) => {
        localStorage.setItem('Festividad', e.target.value);
    });
});

function drop(ev) {
    ev.preventDefault();
    document.getElementById('dropZone').style.backgroundColor = "transparent";
    
    const data = ev.dataTransfer.getData("text");
    const input = document.getElementById('festividadInput');
    if (input) {
        input.value = data; 
        localStorage.setItem('Festividad', data); 
    }
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'info',
        title: `Seleccionado: ${data}`,
        showConfirmButton: false,
        timer: 1500
    });
    localStorage.setItem('Festividad', data);
}

const capitalizar = (str) => str.charAt(0).toUpperCase() + str.slice(1);

function generarBotonesFecha(){
    const contenedor = document.getElementById('contenedorFechasProximas');
    if (!contenedor) return;
    contenedor.innerHTML ='';
    for (let i= 1; i<=3; i++){
        const hoy = new Date();
        const proximaFecha = new Date();
        proximaFecha.setDate(hoy.getDate() + i);
        const opciones = {weekday:'long', day: 'numeric',month:'long'};
        const fechaLegible = capitalizar(proximaFecha.toLocaleDateString('es-ES', opciones));
        const fechaISO = proximaFecha.toISOString().split('T')[0];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className='btn btn-outline-light w-100 text-start btn-fecha mb-2';
        btn.innerHTML = `📅 ${i === 1 ? 'Mañana - ' : ''}${fechaLegible}`;

        btn.onclick = function(){
            document.querySelectorAll('.btn-fecha').forEach(b => {
                b.classList.remove('btn-primary');
                b.classList.add('btn-outline-light');
            });
            
            this.classList.remove('btn-outline-light');
            this.classList.add('btn-primary');
            document.getElementById('fechaManual').value ='';
            document.getElementById('fechaSeleccionadaFinal').value = fechaISO;
            localStorage.setItem('FechaEvento', fechaISO);
        };
        contenedor.appendChild(btn);
    }
}

function seleccionarFechaManual(valor) {

    document.querySelectorAll('.btn-fecha').forEach(b => b.classList.replace('btn-primary', 'btn-outline-light'));
    document.getElementById('fechaSeleccionadaFinal').value = valor;
    localStorage.setItem('FechaEvento', valor);
}

function SeleccionarPrecio(costo){
    localStorage.setItem('PrecioMax', costo);
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `Precio fijado en: $${costo}`,
        showConfirmButton: false,
        timer: 1500
    });
    document.getElementById('contenedorPrecioManual').style.display = 'none';
}

function ShowOtro(){
    const contenedor = document.getElementById('contenedorPrecioManual');
    if (contenedor.style.display === 'none') {
        contenedor.style.display = 'block';
    } else {
        contenedor.style.display = 'none';
    }
}

function SeleccionarPrecioManual(valor){
    if (valor.trim() !== "") {
        localStorage.setItem('PrecioMax', valor);
    }
}

function OrganizadorDelInter(valoru){
    if (valoru.trim() !== "") {
        localStorage.setItem('Organizador', valoru);
    }
}

function GenerarRecibo(){
    let orga = localStorage.getItem('Organizador');
    let fest = localStorage.getItem('Festividad');
    let fech = localStorage.getItem('FechaEvento');
    let pre = localStorage.getItem('PrecioMax');
    let listaRaw = localStorage.getItem('listaParticipantes');
    let listaHTML = '';
    try {
        let participantesArray = JSON.parse(listaRaw);
        
        if (Array.isArray(participantesArray)) {
            listaHTML = participantesArray.map(p => `<li>${p}</li>`).join('');
        } else {
            listaHTML = `<li>${listaRaw}</li>`; 
        }
    } catch (e) {
        listaHTML = `<li>${listaRaw || 'Sin participantes'}</li>`;
    }

    let exclusionesRaw = localStorage.getItem('reglasExclusion');
    let exclusionesHTML = '<em>No se definieron exclusiones.</em>';

    if (exclusionesRaw) {
        try {
            let reglas = JSON.parse(exclusionesRaw);
            let claves = Object.keys(reglas); 

            if (claves.length > 0) {
                exclusionesHTML = '<ul style="text-align: left; font-size: 0.9em;">';
                claves.forEach(sujeto => {
                    let excluidos = reglas[sujeto].join(', '); 
                    exclusionesHTML += `<li><strong>${sujeto}</strong> no le regala a: ${excluidos}</li>`;
                });
                exclusionesHTML += '</ul>';
            }
        } catch (e) {
            console.error("Error al leer exclusiones", e);
        }
    }
    const contenedor = document.getElementById('contenedorRecibo');
    contenedor.innerHTML = `
        <div style="border: 1px solid #000; padding: 20px; max-width: 400px; font-family: sans-serif;">
            <h2>Recibo de Evento</h2>
            <hr>
            <p><strong>Organizador:</strong> ${orga}</p>
            <p><strong>Evento:</strong> ${fest}</p>
            <p><strong>Fecha:</strong> ${fech}</p>
            <p><strong>Precio Máximo:</strong> $${pre}</p>
            <p><strong>Lista de Participantes:</strong></p>
            <ul style="text-align: left; display: inline-block;">
                ${listaHTML}
            </ul>
            <hr>
            <p><strong>Reglas de Exclusión:</strong></p>
                ${exclusionesHTML}
            <hr>
        </div>
    `;
}

function CreadorDeSorteo(){
    let listaRaw = localStorage.getItem('listaParticipantes');
    let listaHTML = '';
    let exclusionesRaw = localStorage.getItem('reglasExclusion');
    let exclusionesHTML = '<em>No se definieron exclusiones.</em>';
}

function realizarSorteo() {
    let participantes = JSON.parse(localStorage.getItem('listaParticipantes')) || [];
    let exclusiones = JSON.parse(localStorage.getItem('reglasExclusion')) || {};
    
    if (participantes.length < 2) {
        Swal.fire("Error", "Necesitas al menos 2 participantes", "error");
        return null;
    }

    let asignaciones = {};
    let exito = false;
    let intentos = 0;

    while (!exito && intentos < 100) {
        intentos++;
        let disponibles = [...participantes];
        let posibleAsignacion = {};
        exito = true;

        for (let emisor of participantes) {
            let candidatos = disponibles.filter(receptor => {
                let esYoMismo = receptor === emisor;
                let estaExcluido = exclusiones[emisor] && exclusiones[emisor].includes(receptor);
                return !esYoMismo && !estaExcluido;
            });

            if (candidatos.length === 0) {
                exito = false;
                break;
            }

            let elegido = candidatos[Math.floor(Math.random() * candidatos.length)];
            posibleAsignacion[emisor] = elegido;
            disponibles = disponibles.filter(d => d !== elegido);
        }

        if (exito) asignaciones = posibleAsignacion;
    }

    if (!exito) {
        Swal.fire("Error", "Las exclusiones son demasiado restrictivas. ¡Es imposible sortear!", "error");
        return null;
    }

    return asignaciones;
}

function CreadorDeSorteo() {
    const resultados = realizarSorteo();
    if (!resultados) return;

    let listaHTML = '<ul>';

    for (let [regalador, receptor] of Object.entries(resultados)) {
        listaHTML += `
            <li class="mb-2">
                <span class="badge bg-primary">${regalador}</span> 
                    le regala a 
                <span class="badge bg-success">${receptor}</span>
            </li>`;
    }
    listaHTML += '</ul>';

    const contenedor = document.getElementById('contenedorSorteo');
    contenedor.innerHTML = `
        <div class="ticket-sorteo" style="border: 2px dashed #0e0e0e; padding: 20px; background: #947ea8;">
            <h3 class="text-center">    Resultados del Sorteo</h3>
            <hr>
            ${listaHTML}
            <hr>
            <button class="btn btn-dark w-100" onclick="window.print()">Imprimir Resultados</button>
        </div>
    `;
}