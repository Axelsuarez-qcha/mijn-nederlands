# Sincronización de Mijn Nederlands

## Primera revisión

1. Abrí el sitio publicado en el navegador habitual de cada dispositivo. Conservá el JSON completo de cada uno por separado.
2. En **Ajustes → Respaldo en Google Drive**, conectá la misma cuenta y usá el mismo Client ID en ambos. Elegí **Revisar sincronización** y luego **Confirmar sincronización** en el primer dispositivo.
3. Repetí desde el segundo dispositivo. Revisá las prácticas y los minutos propuestos. Expandí cada diferencia para ver los valores completos y elegir qué versión usar.
4. Confirmá cuando hayas terminado la práctica en curso. El navegador guarda un respaldo local y se recarga si aplica datos. Volvé al primer dispositivo, revisá el resultado y confirmá para recibir la fusión.

Si un dispositivo ya perdió sus datos, recuperá primero su copia completa desde Ajustes o usá la recuperación explícita desde Drive para un navegador nuevo.

## Uso diario

- La app guarda localmente sin conexión. Después de una visita online, el service worker guarda la interfaz para poder reabrirla offline. Los audios que requieren red conservan ese requisito.
- Con una autorización vigente, la app comprueba Drive al recuperar la conexión, al volver a la pestaña y periódicamente. Envía automáticamente los cambios locales compatibles. Si el resultado cambia lo guardado en el dispositivo, muestra una revisión para confirmar cuando sea posible recargar. Los conflictos y la eliminación de registros de práctica también requieren confirmación.
- Si Google pide volver a conectar, tocá **Conectar Google Drive**. El navegador mantiene el token en memoria durante esa sesión.
- Conservá los archivos de sincronización de Drive. Si falta un archivo del historial, la app detiene la fusión hasta que vuelva a estar disponible.
- Usá **Pausar este dispositivo** para suspender la sincronización automática. Podés seguir haciendo respaldos y reanudar con **Revisar sincronización**.

## Implementación y pruebas

Las versiones nuevas de Drive son inmutables y guardan sus antecesores. La app valida el contenido antes de usarlo, fusiona registros por ID y conserva cambios independientes. Los registros con IDs distintos se preservan como prácticas distintas. Ante conflictos, las dos versiones quedan en Drive y se puede elegir campo por campo. Una restauración local interrumpida se revierte al iniciar la app. Los respaldos anteriores, los archivos de la rama experimental y las claves de recuperación local siguen disponibles sin alteraciones de la sincronización.

Ejecutar `node tests/sync-merge.test.js` y `python tests/drive-sync.browser.py` con Chromium de Playwright instalado. Las pruebas de navegador simulan OAuth y la API de Drive en perfiles separados, incluido un perfil móvil. Antes de activar en producción, verificar autorización, primera fusión y reconexión contra una cuenta real de Drive con dos navegadores y datos de prueba. Los respaldos personales permanecen en Drive y en sus dispositivos.
