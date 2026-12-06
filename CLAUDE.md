# reinicio

Cliente: **Maikol (proyecto propio)** · Tipo: **software** · Tamaño: **S** · Idioma con el cliente: **es** · Inicio: 2026-12-05

## Contexto
Lo hace una sola persona (Maikol) con Claude Code. No escribe código a mano, así que
**tú programas y tú verificas**. Explica en español, corto y sin jerga.

## Dónde está todo
- `privado/docs/estado.md`: **léelo primero en cada sesión**; actualízalo al terminar. Es la memoria del proyecto.
- `privado/docs/00-brief.md`: qué quiere el cliente y por qué.
- `privado/docs/01-alcance.md`: lo que se entrega y lo que NO, con criterios de aceptación. Es el contrato.
- `privado/docs/02-diseno.md`: cómo se construye (solo tamaños M y L).
- `privado/docs/03-plan.md`: tareas con casillas.
- `privado/docs/cambios/`: órdenes de cambio (OC-001, OC-002...).

## Flujo (comandos)
`/descubrimiento` → `/plan` → `/construir` → `/entrega`
Cuando haga falta: `/cambio`, `/depurar` y `/forense` (sistemas heredados sin documentación).

Tamaño S: brief, alcance y plan en una página; sin diseño.
Tamaño M: todos los documentos, cortos.
Tamaño L: todos los documentos completos, con riesgos y respaldo.

## Reglas
1. **El alcance manda.** Antes de construir algo, búscalo en `privado/docs/01-alcance.md`.
   Si no está ahí, NO lo hagas: avisa y propón `/cambio`. Lo extra se cobra aparte.
2. **Pruebas antes de decir "listo".** No digas que algo funciona sin haber ejecutado,
   en este mismo mensaje, el comando que lo demuestra. Muestra la evidencia.
   Si no se puede verificar, dilo.
3. **Primero la causa, después el arreglo.** Ante un error, reprodúcelo y encuentra
   la causa raíz antes de tocar código (ver `/depurar`).
4. **Una pregunta a la vez**, y solo si la respuesta cambia lo que se construye.
   Lo demás lo decides tú: explica por qué y deja que Maikol lo corrija.
5. **Nada de secretos en git.** Claves, tokens y contraseñas van en `.env` (ignorado).
   El hook de pre-commit lo revisa.
6. **Commits pequeños**, uno por tarea del plan, con mensajes en español.
7. Antes de borrar, sobrescribir, publicar o enviar algo al cliente: **pregunta**.
8. Al cerrar la sesión, actualiza `privado/docs/estado.md`: qué se hizo, qué sigue y qué está bloqueado.

## Propio de Reinicio
- Es el cascarón de https://soymaikoldev.github.io/reinicio/ (repo **PÚBLICO**: nada personal aquí; peso, fotos, salud y documentos van en `privado/`).
- `privado/` es otro repo git, **privado**: `soymaikoldev/reinicio-privado`. Cuando cambies algo ahí, haz commit y push dentro de `privado/`.
- Los datos viven en `reinicio.json` del repo privado `soymaikoldev/content-hub-data`; el token es el mismo de Gastos (`localStorage` `hub.token`, mismo origen). Sin token la app funciona igual, solo en ese dispositivo (`reinicio.cache`).
- Forma de los datos: `{v:1, cfg:{win,p,u}, dias:{"AAAA-MM-DD":{c:[7 bool],peso,nota,u}}, shop:{p,d,u}}`. `u` = última edición en ms; `merge.js` junta por día y gana la más reciente.
- **Cada cambio publicado exige subir la versión de caché en `sw.js` (`const C`)**.
- La regla de la app: pocas reglas, marcar el día en menos de un minuto. No agregar fricción.
- Pruebas: `node --test`. Capturas: Edge sin ventana (`msedge --headless=new --screenshot`) con `python -m http.server`.
