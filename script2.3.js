console.log("✅ script.js ejecutándose");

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
        const json = csvToJson(csvText);
		crearConfiguracionNiveles(json)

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






function crearConfiguracionNiveles(json) {
    const container = document.getElementById("levelConfig");
    container.innerHTML = "";

    if (!json.length) return;

    const columnas = Object.keys(json[0]);
    const total = columnas.length;

    const niveles = [];
    for (let i = 1; i <= total; i++) {
        niveles.push("Nivel " + i);
    }
    niveles.push("Valor");

    columnas.forEach((col, index) => {
        const row = document.createElement("div");
        row.style.marginBottom = "6px";

        const label = document.createElement("label");
        label.innerText = `Columna "${col}": `;

        const select = document.createElement("select");
        select.dataset.columna = col;

        niveles.forEach(n => {
            const opt = document.createElement("option");
            opt.value = n;
            opt.innerText = n;
            select.appendChild(opt);
        });

        select.selectedIndex = index;

        select.addEventListener("change", validarNivelesUnicos);

        row.appendChild(label);
        row.appendChild(select);
        container.appendChild(row);
    });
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