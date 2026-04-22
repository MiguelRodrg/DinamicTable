console.log("✅ script.js ejecutándose");

var jsonOriginal = [];
var columnasCSV = [];

const SUBTOTALES_POR_NIVEL = true;

// Obtener input
var input = document.getElementById("csvInput");

if (!input) {
    console.error("❌ No se encontró el input csvInput");
} else {
    console.log("✅ Input csvInput encontrado");
}

// Listener de carga de archivo
input.addEventListener("change", function () {
    var file = input.files[0];

    if (!file) {
        console.warn("⚠️ No se seleccionó archivo");
        return;
    }

    console.log("📄 Archivo seleccionado:", file.name);

    var reader = new FileReader();

    reader.onload = function (event) {
        console.log("✅ Archivo leído correctamente");

        var csvText = event.target.result;
        console.log("📄 Contenido CSV:");
        console.log(csvText);

        // Convertir CSV a JSON
        var json = csvToJson(csvText);
		jsonOriginal = json;
		columnasCSV = Object.keys(json[0]);

		crearConfiguracionNiveles(columnasCSV);
		document.getElementById("btnGenerar").disabled = false;


        console.log("✅ JSON resultante:");
        console.log(json);
    };

    reader.onerror = function () {
        console.error("❌ Error leyendo el archivo");
    };

    reader.readAsText(file, "UTF-8");

	if (!validarNivelesUnicos()) {
		alert("Debes asignar niveles únicos a cada columna");
		return;
	}
});



document.getElementById("btnGenerar").addEventListener("click", generarJsonAgrupado);




function generarJsonAgrupado() {
    const mapa = obtenerMapaNiveles();
    if (!mapa) return;

    const agrupado = agruparPorNiveles(jsonOriginal, mapa);

    console.log("✅ JSON agrupado por niveles:");
    console.log(agrupado);

	generarTablaDesdeJSON(agrupado);
}



function obtenerMapaNiveles() {
    const selects = document.querySelectorAll("#levelConfig select");
    const usados = new Set();
    const mapa = [];

    for (let s of selects) {
        if (usados.has(s.value)) {
            alert("❌ Una columna está asignada a más de un nivel");
            return null;
        }
        usados.add(s.value);
        mapa.push(s.value);
    }

    return mapa;
}



function agruparPorNiveles(data, niveles) {

    function agrupar(recursos, nivelIndex) {
        if (nivelIndex >= niveles.length) return recursos;

        const clave = niveles[nivelIndex];
        const resultado = {};

        recursos.forEach(item => {
            const valorClave = item[clave];

            if (!resultado[valorClave]) {
                resultado[valorClave] = [];
            }
            resultado[valorClave].push(item);
        });

        // recursión
        for (let k in resultado) {
            resultado[k] = agrupar(resultado[k], nivelIndex + 1);
        }

        return resultado;
    }

    return agrupar(data, 0);
}





// ===============================
// Conversión simple CSV → JSON
// ===============================
function csvToJson(csv) {
    var lines = csv.split(/\r?\n/).filter(function (l) {
        return l.trim() !== "";
    });

    if (lines.length < 2) {
        console.warn("⚠️ CSV sin datos");
        return [];
    }

    var headers = lines[0].split(",").map(function (h) {
        return h.trim();
    });

    var result = [];

    for (var i = 1; i < lines.length; i++) {
        var obj = {};
        var currentLine = lines[i].split(",");

        for (var j = 0; j < headers.length; j++) {
            obj[headers[j]] = (currentLine[j] || "").trim();
        }

        result.push(obj);
    }

    return result;
}






function crearConfiguracionNiveles(columnas) {
    const container = document.getElementById("levelConfig");
    container.innerHTML = "";

    const totalNiveles = columnas.length;

    for (let i = 0; i < totalNiveles; i++) {
        const nivelNum = i + 1;

        const fila = document.createElement("div");
        fila.style.marginBottom = "6px";

        const label = document.createElement("label");
        label.innerText = `Nivel ${nivelNum}: `;

        const select = document.createElement("select");
        select.dataset.nivel = nivelNum;

        columnas.forEach(col => {
            const opt = document.createElement("option");
            opt.value = col;
            opt.innerText = col;
            select.appendChild(opt);
        });

        // selección inicial en orden natural
        select.selectedIndex = i;

        fila.appendChild(label);
        fila.appendChild(select);
        container.appendChild(fila);
    }
}




function validarNivelesUnicos() {
    const selects = document.querySelectorAll("#levelConfig select");
    const usados = new Set();
    let valido = true;

    selects.forEach(s => {
        if (usados.has(s.value)) {
            s.style.border = "2px solid red";
            valido = false;
        } else {
            s.style.border = "1px solid #ccc";
            usados.add(s.value);
        }
    });

    return valido;
}
``






function generarTablaDesdeJSON(jsonAgrupado) {
    const tbody = document.querySelector("#tablaResultado tbody");
    tbody.innerHTML = "";

    const raiz = {
        nombre: "ROOT",
        nivel: 0,
        hijos: Object.keys(jsonAgrupado).map(k =>
            normalizarNodo(k, jsonAgrupado[k], 1)
        )
    };

    calcularSubtotales(raiz);

    const niveles = profundidadMaxima(jsonAgrupado);
    const columnasTotales = niveles + 1; // niveles + valor

    raiz.hijos.forEach(n => {
        renderNodo(n, tbody, niveles, columnasTotales);
    });
}


function normalizarNodo(nombre, contenido, nivel) {
    if (Array.isArray(contenido)) {
        return {
            nombre,
            nivel,
            hijos: contenido.map(item => ({
                nombre: item.nombre,
                valor: Number(item.valor),
                nivel: nivel + 1,
                filas: 1
            })),
            subtotal: 0,
            filas: 0
        };
    }

    const hijos = Object.keys(contenido).map(k =>
        normalizarNodo(k, contenido[k], nivel + 1)
    );

    return {
        nombre,
        nivel,
        hijos,
        subtotal: 0,
        filas: 0
    };
}


function calcularSubtotales(nodo) {
    if (!nodo.hijos) return nodo.valor;

    let suma = 0;
    let filas = 0;

    nodo.hijos.forEach(hijo => {
        const val = calcularSubtotales(hijo);
        suma += val;
        filas += hijo.filas;
    });

    nodo.subtotal = suma;
    nodo.filas = filas + (SUBTOTALES_POR_NIVEL ? 1 : 0);

    return suma;
}



function profundidadMaxima(obj, nivel = 0) {
    if (Array.isArray(obj)) return nivel;
    return Math.max(...Object.values(obj).map(v =>
        profundidadMaxima(v, nivel + 1)
    ));
}


function renderNodo(nodo, tbody, niveles, columnasTotales, filaActual) {
    let primeraFila = true;
    let filaBase = null;

    nodo.hijos.forEach(hijo => {
        const tr = document.createElement("tr");
        if (!filaBase) filaBase = tr;

        if (primeraFila) {
            const td = document.createElement("td");
            td.textContent = nodo.nombre;
            td.rowSpan = nodo.filas;
            tr.appendChild(td);
            primeraFila = false;
        }

        if (hijo.hijos) {
            renderNodo(hijo, tbody, niveles, columnasTotales, tr);
        } else {
            const tdNombre = document.createElement("td");
            tdNombre.textContent = hijo.nombre;
            tr.appendChild(tdNombre);

            const tdValor = document.createElement("td");
            tdValor.textContent = hijo.valor;
            tr.appendChild(tdValor);
        }

        tbody.appendChild(tr);
    });

    // 🔴 Subtotal del nodo
    if (SUBTOTALES_POR_NIVEL) {
        const trSub = document.createElement("tr");
        trSub.style.fontWeight = "bold";

        const tdLabel = document.createElement("td");
        tdLabel.colSpan = columnasTotales - 1;
        tdLabel.textContent = `Subtotal ${nodo.nombre}`;

        const tdVal = document.createElement("td");
        tdVal.textContent = nodo.subtotal;

        trSub.appendChild(tdLabel);
        trSub.appendChild(tdVal);
        tbody.appendChild(trSub);
    }
}
