/* =========================================================
   Latento – Cuestionario ASRS v1.1, Parte A
   ---------------------------------------------------------
   Todo se calcula en el navegador. No se guarda ni se envía
   ninguna respuesta.

   Regla de la escala (Kessler et al., 2005):
   - Preguntas 1 a 3: cuentan si la respuesta es
     "A veces" o más.
   - Preguntas 4 a 6: cuentan si la respuesta es
     "A menudo" o más.
   - 4 o más respuestas en la zona marcada: los síntomas son
     muy compatibles con TDAH en adultos y se recomienda
     una evaluación profesional.
   ========================================================= */

(function () {
  "use strict";

  // Texto literal de la versión validada en español:
  // Ramos-Quiroga et al. (2009), Rev Neurol 48(9), Tabla I.
  var OPCIONES = ["Nunca", "Rara vez", "A veces", "A menudo", "Muy a menudo"];

  // umbral = índice mínimo de OPCIONES que cuenta para la escala
  var PREGUNTAS = [
    { texto: "¿Con qué frecuencia tiene usted dificultad para acabar los detalles finales de un proyecto, una vez que ha terminado con las partes difíciles?", umbral: 2 },
    { texto: "¿Con qué frecuencia tiene usted dificultad para ordenar las cosas cuando está realizando una tarea que requiere organización?", umbral: 2 },
    { texto: "¿Con qué frecuencia tiene usted problemas para recordar citas u obligaciones?", umbral: 2 },
    { texto: "Cuando tiene que realizar una tarea que requiere pensar mucho, ¿con qué frecuencia evita o retrasa empezarla?", umbral: 3 },
    { texto: "¿Con qué frecuencia mueve continuamente o retuerce las manos o los pies cuando tiene que permanecer sentado por mucho tiempo?", umbral: 3 },
    { texto: "¿Con qué frecuencia se siente demasiado activo e impulsado a hacer cosas, como si lo empujase un motor?", umbral: 3 }
  ];

  var UMBRAL_TOTAL = 4;

  var form = document.getElementById("asrs");
  var contenedor = document.getElementById("preguntas");
  var faltan = document.getElementById("faltan");
  var resultado = document.getElementById("resultado");
  var mensaje = document.getElementById("resultado-mensaje");
  var lista = document.getElementById("resultado-lista");

  // ---------- Construir las preguntas ----------
  PREGUNTAS.forEach(function (p, i) {
    var fs = document.createElement("fieldset");
    fs.className = "pregunta";
    fs.id = "pregunta-" + (i + 1);

    var lg = document.createElement("legend");
    lg.innerHTML = '<span class="num">' + (i + 1) + "</span> " + p.texto;
    fs.appendChild(lg);

    var ops = document.createElement("div");
    ops.className = "opciones";
    OPCIONES.forEach(function (op, j) {
      var id = "q" + i + "-" + j;
      var input = document.createElement("input");
      input.type = "radio";
      input.name = "q" + i;
      input.id = id;
      input.value = j;
      var label = document.createElement("label");
      label.htmlFor = id;
      label.textContent = op;
      ops.appendChild(input);
      ops.appendChild(label);
    });
    fs.appendChild(ops);
    contenedor.appendChild(fs);
  });

  function respuestas() {
    return PREGUNTAS.map(function (_, i) {
      var marcada = form.querySelector('input[name="q' + i + '"]:checked');
      return marcada ? Number(marcada.value) : null;
    });
  }

  form.addEventListener("change", function (e) {
    var fs = e.target.closest(".pregunta");
    if (fs) fs.classList.remove("sin-respuesta");
    faltan.textContent = "";
  });

  form.addEventListener("reset", function () {
    document.querySelectorAll(".pregunta").forEach(function (fs) {
      fs.classList.remove("sin-respuesta");
    });
    faltan.textContent = "";
    resultado.hidden = true;
  });

  // ---------- Calcular el resultado ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var r = respuestas();

    var sinResponder = [];
    r.forEach(function (v, i) {
      var fs = document.getElementById("pregunta-" + (i + 1));
      fs.classList.toggle("sin-respuesta", v === null);
      if (v === null) sinResponder.push(i + 1);
    });
    if (sinResponder.length) {
      faltan.textContent = sinResponder.length === 1
        ? "Falta responder la pregunta " + sinResponder[0] + "."
        : "Faltan por responder las preguntas " + sinResponder.join(", ") + ".";
      document.getElementById("pregunta-" + sinResponder[0]).scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    var marcadas = r.filter(function (v, i) { return v >= PREGUNTAS[i].umbral; }).length;

    if (marcadas >= UMBRAL_TOTAL) {
      mensaje.innerHTML =
        '<div class="resultado-caja resultado-alto">' +
        "<p><strong>" + marcadas + " de 6</strong> de tus respuestas están en la zona marcada por la escala.</p>" +
        "<p>Tus respuestas se parecen al patrón que se observa con frecuencia en adultos con TDAH. " +
        "<strong>Esto no es un diagnóstico</strong>, pero sí una buena razón para conversarlo con un profesional, " +
        "que podrá hacer una evaluación completa y ayudarte a entender qué está pasando.</p>" +
        "</div>";
    } else {
      mensaje.innerHTML =
        '<div class="resultado-caja resultado-bajo">' +
        "<p><strong>" + marcadas + " de 6</strong> de tus respuestas están en la zona marcada por la escala.</p>" +
        "<p>Tus respuestas no coinciden con el patrón que la escala asocia con el TDAH en adultos. " +
        "Aun así, si sientes que la atención, la organización o la inquietud te generan dificultades en tu vida, " +
        "vale la pena hablarlo con un profesional: este cuestionario es solo una primera orientación.</p>" +
        "</div>";
    }

    lista.innerHTML = "";
    r.forEach(function (v, i) {
      var li = document.createElement("li");
      var cuenta = v >= PREGUNTAS[i].umbral;
      li.className = cuenta ? "cuenta" : "";
      li.innerHTML = PREGUNTAS[i].texto +
        '<br><span class="respuesta">' + (cuenta ? "● " : "○ ") + OPCIONES[v] + "</span>";
      lista.appendChild(li);
    });

    resultado.hidden = false;
    resultado.focus({ preventScroll: true });
    resultado.scrollIntoView({ behavior: "smooth", block: "start" });
  });
})();
