let tarjetas = JSON.parse(localStorage.getItem("tarjetas")) || [];
let indiceActual = 0;
let mostrandoRespuesta = false;
let carpetaSeleccionada = null;
let tarjetasFiltradas = [];
let editandoIndex = null;

// Guardar en localStorage
function guardarDatos() {
    localStorage.setItem("tarjetas", JSON.stringify(tarjetas));
}

// Crear nueva tarjeta (limpia inputs)
function nuevaCreacion() {
    mostrarCrear();
    limpiarInputs();
}

// Limpiar inputs
function limpiarInputs() {
    document.getElementById("pregunta").value = "";
    document.getElementById("respuesta").value = "";
    document.getElementById("carpeta").value = "";
    editandoIndex = null;
}

// Guardar edición o crear
function guardarEdicionOCrear() {
    let pregunta = document.getElementById("pregunta").value.trim();
    let respuesta = document.getElementById("respuesta").value.trim();
    let carpeta = document.getElementById("carpeta").value.trim() || "General";

    if (!pregunta || !respuesta) return;

    if (editandoIndex !== null) {
        tarjetas[editandoIndex].pregunta = pregunta;
        tarjetas[editandoIndex].respuesta = respuesta;
        tarjetas[editandoIndex].carpeta = carpeta;
        editandoIndex = null;
    } else {
        tarjetas.push({ pregunta, respuesta, carpeta });
    }

    guardarDatos();
    limpiarInputs();
    mostrarTemasCrear();
    document.getElementById("tarjetasTema").innerHTML = "";
}

// Mostrar pantalla crear
function mostrarCrear() {
    document.getElementById("crear").style.display = "block";
    document.getElementById("estudiar").style.display = "none";
    document.getElementById("seleccionCarpeta").style.display = "none";
    mostrarTemasCrear();
    document.getElementById("tarjetasTema").innerHTML = "";
}

// Mostrar temas
function mostrarTemasCrear() {
    let contenedor = document.getElementById("temasCrear");
    contenedor.innerHTML = "";

    let carpetas = [...new Set(tarjetas.filter(t => t.carpeta).map(t => t.carpeta))];

    carpetas.forEach(c => {
        let div = document.createElement("div");
        div.className = "tema-pequeno";
        div.textContent = c;
        div.onclick = () => mostrarTarjetasDeTema(c);
        contenedor.appendChild(div);
    });
}

// Mostrar tarjetas de un tema y rellenar automáticamente el input de carpeta
function mostrarTarjetasDeTema(carpeta) {
    let contenedor = document.getElementById("tarjetasTema");
    contenedor.innerHTML = "";
    document.getElementById("carpeta").value = carpeta;

    let tarjetasTema = tarjetas.filter(t => t.carpeta === carpeta);
    tarjetasTema.forEach((t) => {
        let div = document.createElement("div");
        div.className = "tarjeta-pequena";
        div.innerHTML = `
            <strong>${t.pregunta}</strong><br>${t.respuesta}<br>
            <button onclick="editarDesdeMini(${tarjetas.indexOf(t)})">✏️</button>
            <button onclick="borrarDesdeMini(${tarjetas.indexOf(t)})">🗑️</button>
        `;
        contenedor.appendChild(div);
    });
}

// Editar tarjeta desde miniatura
function editarDesdeMini(index) {
    let t = tarjetas[index];
    document.getElementById("pregunta").value = t.pregunta;
    document.getElementById("respuesta").value = t.respuesta;
    document.getElementById("carpeta").value = t.carpeta;
    editandoIndex = index;
}

// Borrar tarjeta desde miniatura
function borrarDesdeMini(index) {
    tarjetas.splice(index, 1);
    guardarDatos();
    mostrarTemasCrear();
    document.getElementById("tarjetasTema").innerHTML = "";
}

// SELECCIÓN DE CARPETA ANTES DE ESTUDIAR
function mostrarSeleccionCarpeta() {
    document.getElementById("crear").style.display = "none";
    document.getElementById("estudiar").style.display = "none";
    document.getElementById("seleccionCarpeta").style.display = "block";

    let lista = document.getElementById("listaCarpetas");
    lista.innerHTML = "";

    let carpetasUnicas = [...new Set(tarjetas.map(t => t.carpeta))];
    if (!carpetasUnicas.length) {
        lista.innerHTML = "<p>No hay carpetas. Crea tarjetas primero.</p>";
        return;
    }

    carpetasUnicas.forEach(c => {
        let btn = document.createElement("button");
        btn.textContent = c;
        btn.onclick = () => iniciarEstudioCarpeta(c);
        lista.appendChild(btn);
    });
}

// Iniciar estudio desde selección de carpeta
function iniciarEstudioCarpeta(carpeta) {
    carpetaSeleccionada = carpeta;
    indiceActual = 0;
    mostrandoRespuesta = false;

    // Mostrar pantalla de estudio
    document.getElementById("seleccionCarpeta").style.display = "none";
    document.getElementById("estudiar").style.display = "flex";

    // Filtrar tarjetas del tema seleccionado
    tarjetasFiltradas = tarjetas.filter(t => t.carpeta === carpetaSeleccionada);

    // Mostrar la primera tarjeta del tema
    mostrarTarjetaCarpeta();

    // Rellenar input de Carpeta/Tema en creación solo para añadir nuevas tarjetas
    document.getElementById("carpeta").value = carpeta;
}

// Mostrar tarjeta en estudio
function mostrarTarjetaCarpeta() {
    let tarjeta = document.getElementById("tarjetaGrande");
    let front = tarjeta.querySelector(".front");
    let back = tarjeta.querySelector(".back");

    if (!tarjetasFiltradas.length) {
        front.textContent = "No hay tarjetas en esta carpeta";
        back.textContent = "";
        tarjeta.classList.remove("flipped");
        return;
    }

    mostrandoRespuesta = false;
    front.textContent = tarjetasFiltradas[indiceActual].pregunta;
    back.textContent = tarjetasFiltradas[indiceActual].respuesta;
    tarjeta.classList.remove("flipped");
}

// Girar tarjeta
function girarTarjeta() {
    let tarjeta = document.getElementById("tarjetaGrande");
    tarjeta.classList.toggle("flipped");
    mostrandoRespuesta = !mostrandoRespuesta;
}

// Navegación
function siguiente() {
    if (indiceActual < tarjetasFiltradas.length - 1) {
        indiceActual++;
        mostrarTarjetaCarpeta();
    }
}

function anterior() {
    if (indiceActual > 0) {
        indiceActual--;
        mostrarTarjetaCarpeta();
    }
}

// Borrar y editar en estudio
function borrarTarjeta() {
    if (!tarjetasFiltradas.length) return;

    let indexOriginal = tarjetas.indexOf(tarjetasFiltradas[indiceActual]);
    tarjetas.splice(indexOriginal, 1);
    guardarDatos();

    if (indiceActual > 0) indiceActual--;
    mostrarTarjetaCarpeta();
}

function editarTarjeta() {
    if (!tarjetasFiltradas.length) return;

    let tarjetaActual = tarjetasFiltradas[indiceActual];
    document.getElementById("pregunta").value = tarjetaActual.pregunta;
    document.getElementById("respuesta").value = tarjetaActual.respuesta;
    document.getElementById("carpeta").value = tarjetaActual.carpeta;
    editandoIndex = tarjetas.indexOf(tarjetaActual);
    mostrarCrear();
}

// Inicializar
nuevaCreacion();