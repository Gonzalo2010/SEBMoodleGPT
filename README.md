# SEBMoodleGPT

Versión modificada de Safe Exam Browser (SEB) con MoodleGPT integrado, utilizando la API de Claude (Sonnet 5.5) de Anthropic.

Tarea de clase de ciberseguridad ofensiva.

## Qué es

SEB es un navegador seguro para exámenes. MoodleGPT es una extensión de Chrome que resuelve quizzes de Moodle con IA. Este proyecto combina ambos: la funcionalidad de MoodleGPT se inyecta directamente dentro de SEB como JavaScript embebido, sin necesidad de extensiones.

## Cómo descargar el .exe

1. Ir a la pestaña **Actions** de este repositorio
2. Seleccionar la última ejecución del workflow **Build SEB with MoodleGPT** que esté en verde (✅)
3. Bajar hasta **Artifacts** y descargar **SEB-MoodleGPT-x64-Release**
4. Descomprimir el ZIP en una carpeta

## Cómo ejecutarlo

1. Abrir `SafeExamBrowser.exe` de la carpeta descomprimida
2. Configurar SEB para que apunte a tu Moodle como harías normalmente
3. Navegar hasta un quiz de Moodle y empezar el intento

## Cómo usar MoodleGPT dentro de SEB

### Activar
- **Mantener pulsada la tecla Ctrl** y hacer **click en el texto de la pregunta** que quieras resolver
- Mientras Ctrl esté pulsado, Claude analizará la pregunta y autocompletará la respuesta

### Desactivar
- **Soltar Ctrl** → se aborta inmediatamente cualquier petición en curso, se frena en seco
- No queda rastro, no hay indicadores visuales

### Volver a usar
- Volver a pulsar Ctrl y hacer click en otra pregunta (o la misma)
- Se puede usar tantas veces como se quiera

### Kill switch (desactivar permanentemente)
- **Pulsar Ctrl 3 veces rápido** (en menos de 5 segundos) → MoodleGPT se desactiva permanentemente para ese examen
- No se puede reactivar sin recargar la página

## Tipos de pregunta soportados

- ✅ Respuesta única (radio button)
- ✅ Respuestas múltiples (checkbox)
- ✅ Desplegables / ordenar (select)
- ✅ Texto libre (input text / textarea)
- ✅ Numérico (input number)
- ✅ Editor Atto (preguntas de ensayo)
- ✅ Preguntas con imágenes

## Qué archivos se han modificado respecto al SEB original

| Archivo | Qué hace |
|---------|----------|
| `Content/MoodleGpt.js` | Toda la lógica de MoodleGPT portada a JavaScript vanilla, sin dependencias |
| `Content/ContentLoader.cs` | Nuevo método para cargar el JS como recurso embebido |
| `Handlers/RenderProcessMessageHandler.cs` | Inyecta el JS automáticamente cuando detecta una página de quiz Moodle |
| `Handlers/RequestHandler.cs` | Permite las peticiones a `api.anthropic.com` sin que el filtro las bloquee |
| `Handlers/ResourceHandler.cs` | Lo mismo para peticiones de recursos |
| `ConfigurationResponsibility.cs` | Desactiva restricciones CORS para que las llamadas a la API funcionen |
| `SafeExamBrowser.Browser.csproj` | Registra el archivo JS como recurso embebido en el proyecto |

## Configurar la API key

Necesitas una API key de Anthropic (Claude). Hay dos formas de configurarla:

### Opción 1: Archivo `apikey.txt` (recomendada)

Crear un archivo `apikey.txt` en la misma carpeta que `SafeExamBrowser.exe` con tu API key:

```
sk-ant-api03-tu-clave-aqui
```

### Opción 2: Variable de entorno

Definir la variable de entorno `MOODLEGPT_API_KEY` con tu API key antes de ejecutar SEB.

> La API key se ofusca en memoria (hex) y nunca se muestra en la interfaz. El archivo `apikey.txt` está en `.gitignore` para que no se suba al repositorio por error.

## Compilación manual

Si quieres compilarlo tú mismo:

1. Necesitas Visual Studio 2022+ con soporte para .NET Framework 4.8
2. Clonar este repositorio
3. Abrir `SafeExamBrowser.sln`
4. Restaurar paquetes NuGet
5. Compilar en Release x64

También se compila automáticamente con GitHub Actions en cada push.

## Disclaimer

Este proyecto es exclusivamente con fines educativos como tarea de una asignatura de ciberseguridad. No me hago responsable del uso indebido.
