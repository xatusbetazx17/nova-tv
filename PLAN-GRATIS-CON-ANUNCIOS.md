# Nova TV — Plan gratis con anuncios (acordado 12 dic 2026)

Idea de Marcelo: app gratis para todos con anuncios; quien no quiere anuncios paga $4.99/mes (planes actuales $4.99 / $12.99 / $39.99). Así la gente queda contenta, entra más gente, y se gana de los dos lados: anuncios + suscripciones sin anuncios.

## Por qué no todavía
- AdSense paga centavos con poco tráfico; el dinero llega con miles de usuarios diarios.
- AdSense exige dominio propio y aprobación; en GitHub Pages no funciona bien.
- Primero: primeros clientes pagando con la prueba de 3 días, como está ahora.

## Pasos cuando toque
1. Mudarse de GitHub Pages a Firebase Hosting o Cloudflare Pages + dominio propio (plan ya acordado). APK/AppImage siguen en GitHub Releases; cuentas siguen en Firebase; redirigir is.gd/novatvapp.
2. Crear cuenta Google AdSense con el dominio, política de privacidad en la app, esperar aprobación.
3. Cambiar modelo: gratis con anuncios para todos; pagando se quitan los anuncios (y soporte prioritario).
4. Anuncios discretos: nunca tapando el video ni en perfil de niños sin revisar políticas; frecuencia baja para no espantar.
5. Ingreso de anuncios también se reporta: impuestos + certificación unemployment.

## Estado
- Anotado 12 dic 2026 a petición de Marcelo. No implementar hasta que él lo pida y exista dominio propio + tráfico.

## Preparación en la app (12 dic 2026, dormido)
Ya quedó preparado en el código SIN cambiar el comportamiento actual:
- Interruptor `FREE_WITH_ADS = false` en index.html. Apagado = como ahora: prueba de 3 días y luego activación pagada.
- En el panel 👑 Admin hay una casilla "Vista previa: modo gratis con anuncios" (26 idiomas) que solo afecta el aparato de Marcelo (localStorage `novatv-free-ads-preview`). Para probarlo: encenderla, cerrar sesión y entrar con una cuenta de cliente vencida en ese mismo aparato; entra gratis y ve el espacio publicitario de prueba. Apagarla vuelve todo a como estaba.
- Encendido (futuro): el cliente vencido entra gratis con un espacio publicitario discreto que nunca tapa el video. Regla de respeto: admin, prueba y clientes que pagaron NUNCA ven anuncios (el año pagado se respeta completo); perfil de niños tampoco.
- Todavía NO hay código de AdSense ni scripts de anuncios; es solo un espacio de prueba con texto.

## Cómo activarlo de verdad después
1. Dominio propio + mudanza a Firebase Hosting o Cloudflare Pages; redirigir is.gd/novatvapp.
2. Cuenta AdSense aprobada con ese dominio + política de privacidad en la app.
3. Avisar a los clientes antes del cambio (mensaje en la app y WhatsApp) y regalar días extra (ej. 7 días, o un mes a quien pagó el año) a los que ya pagaban.
4. Poner `FREE_WITH_ADS = true` en index.html (o moverlo a configuración del servidor/Firestore si se quiere encender sin republicar) y reemplazar el espacio de prueba por el bloque real de AdSense.
5. Verificar: vencido entra con anuncios; pagado/prueba/admin/niños sin anuncios. Reportar ingreso de anuncios en impuestos y unemployment.
