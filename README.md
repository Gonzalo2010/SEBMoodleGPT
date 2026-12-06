# SEBMoodleGPT

Versión modificada de Safe Exam Browser (SEB) con MoodleGPT integrado. Soporta múltiples proveedores de IA.

Tarea de clase de ciberseguridad ofensiva.

## Qué es

SEB es un navegador seguro para exámenes. MoodleGPT es una extensión de Chrome que resuelve quizzes de Moodle con IA. Este proyecto combina ambos: la funcionalidad de MoodleGPT se inyecta directamente dentro de SEB como JavaScript embebido, sin necesidad de extensiones.

## Modelos soportados

| Proveedor | Modelo | Notas |
|-----------|--------|-------|
| Anthropic | Claude Sonnet 5.5 | Recomendado |
| Anthropic | Claude Haiku 5.5 | Más rápido y barato |
| OpenAI | GPT-4o | |
| OpenAI | GPT-4o mini | Más rápido y barato |
| Google | Gemini 2.5 Flash | |
| Google | Gemini 2.5 Pro | |

## Cómo descargar e instalar

1. Ir a la pestaña **Actions** de este repositorio
2. Seleccionar la última ejecución del workflow **Build SEB with MoodleGPT** que esté en verde
3. Bajar hasta **Artifacts** y descargar **SEBMoodleGPT-Installer**
4. Descomprimir el ZIP y ejecutar `SEBMoodleGPT-Setup.exe`
5. Durante la instalación se te pedirá que elijas el **modelo de IA** e introduzcas tu **API key**
6. Listo, abrir Safe Exam Browser desde el acceso directo

Para cambiar de modelo o clave, borra la carpeta `SEBMoodleGPT` de `%AppData%` y reinstala.

## Cómo usar MoodleGPT dentro de SEB

### Activar
- **Mantener pulsada la tecla Ctrl** y hacer **click en el texto de la pregunta** que quieras resolver
- Mientras Ctrl esté pulsado, la IA analizará la pregunta y autocompletará la respuesta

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

- Respuesta única (radio button)
- Respuestas múltiples (checkbox)
- Desplegables / ordenar (select)
- Texto libre (input text / textarea)
- Numérico (input number)
- Editor Atto (preguntas de ensayo)
- Preguntas con imágenes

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
