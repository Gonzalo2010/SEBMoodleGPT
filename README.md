<p align="center">
  <img src="https://img.shields.io/badge/SEB-MoodleGPT-blue?style=for-the-badge&logo=windows" alt="SEBMoodleGPT"/>
</p>

<h1 align="center">SEBMoodleGPT</h1>

<p align="center">
  Safe Exam Browser modificado con IA integrada para resolver quizzes de Moodle.<br>
  Soporta <b>Claude</b>, <b>GPT-4o</b> y <b>Gemini</b>.
</p>

<p align="center">
  <a href="https://github.com/Gonzalo2010/SEBMoodleGPT/actions"><img src="https://img.shields.io/github/actions/workflow/status/Gonzalo2010/SEBMoodleGPT/build-seb.yml?label=Build&style=flat-square" alt="Build"/></a>
  <img src="https://img.shields.io/badge/plataforma-Windows%20x64-0078D6?style=flat-square&logo=windows" alt="Windows"/>
  <img src="https://img.shields.io/badge/.NET%20Framework-4.8-512BD4?style=flat-square" alt=".NET"/>
  <img src="https://img.shields.io/badge/licencia-MPL--2.0-green?style=flat-square" alt="Licencia"/>
</p>

---

## Qué es

**SEB** (Safe Exam Browser) es un navegador blindado para exámenes online. **MoodleGPT** es una extensión de Chrome que resuelve quizzes de Moodle con IA.

Este proyecto combina ambos: la funcionalidad de MoodleGPT se inyecta directamente dentro de SEB como JavaScript embebido, sin extensiones, sin rastro, indetectable.

> Proyecto educativo de ciberseguridad ofensiva.

---

## Modelos soportados

| Proveedor | Modelo | Velocidad | Coste |
|:---------:|--------|:---------:|:-----:|
| **Anthropic** | Claude Sonnet 5.5 | Media | Medio |
| **Anthropic** | Claude Haiku 5.5 | Alta | Bajo |
| **OpenAI** | GPT-4o | Media | Medio |
| **OpenAI** | GPT-4o mini | Alta | Bajo |
| **Google** | Gemini 2.5 Flash | Alta | Bajo |
| **Google** | Gemini 2.5 Pro | Media | Medio |

---

## Instalacion

1. Ir a [**Releases**](https://github.com/Gonzalo2010/SEBMoodleGPT/releases) y descargar `SEBMoodleGPT-Setup.exe`
2. Ejecutar el instalador
3. Elegir el **modelo de IA** y meter tu **API key**
4. Listo

---

## Uso

| Accion | Tecla |
|--------|-------|
| **Activar** | Mantener `Ctrl` + click en la pregunta |
| **Desactivar** | Soltar `Ctrl` (aborta todo al instante) |
| **Kill switch** | Pulsar `Ctrl` 3 veces en menos de 5s (desactiva permanentemente) |

- No queda rastro ni indicadores visuales
- Se puede usar tantas veces como se quiera
- El kill switch solo se resetea recargando la pagina

---

## Tipos de pregunta

- Respuesta unica (radio)
- Respuestas multiples (checkbox)
- Desplegables y ordenar (select)
- Texto libre (input / textarea)
- Numerico (input number)
- Editor Atto (ensayo)
- Preguntas con imagenes

---

## Arquitectura

```
SafeExamBrowser.exe
    |
    +-- RenderProcessMessageHandler.cs    // Detecta pagina de quiz Moodle
    |       |
    |       +-- ContentLoader.cs          // Carga MoodleGpt.js como recurso embebido
    |               |
    |               +-- MoodleGpt.js      // Logica completa: Ctrl, API call, autocomplete
    |
    +-- RequestHandler.cs                 // Bypass filtro URL para APIs de IA
    +-- ResourceHandler.cs                // Bypass filtro recursos para APIs de IA
    +-- ConfigurationResponsibility.cs    // Desactiva CORS
```

La API key se guarda en `%AppData%\SEBMoodleGPT\config` durante la instalacion, ofuscada en memoria en tiempo de ejecucion.

---

## Compilacion manual

```bash
# Requisitos: Visual Studio 2022+, .NET Framework 4.8
git clone https://github.com/Gonzalo2010/SEBMoodleGPT.git
cd SEBMoodleGPT
nuget restore SafeExamBrowser.sln
msbuild SafeExamBrowser.sln /p:Configuration=Release /p:Platform=x64
```

---

## Disclaimer

Este proyecto es exclusivamente con fines educativos como tarea de una asignatura de ciberseguridad. No me hago responsable del uso indebido.
