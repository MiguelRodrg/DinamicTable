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
        var json = csvToJson(csvText);

        console.log("✅ JSON resultante:");
        console.log(json);
    };

    reader.onerror = function () {
        console.error("❌ Error leyendo el archivo");
    };

    reader.readAsText(file, "UTF-8");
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