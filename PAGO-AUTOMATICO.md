# Nova TV — Pago automático verdadero: pasos para Marcelo

Actualización v1.5.5 (14 dic 2026): ya tienes **PayPal Business**
(colladomarcelo11@gmail.com, God First Deals) y el botón de la app ahora
es **suscripción automática** de PayPal ($4.99/mes, $12.99/3 meses,
$39.99/año): se renueva sola y el cliente puede cancelarla en PayPal.
El botón manda `custom` = UID del cliente. La **activación** sigue
semiautomática (cliente toca «Ya pagué», tú activas en 👑 Admin) hasta
desplegar el webhook gratis ya preparado en
`tools/paypal-ipn-worker.js` (Cloudflare Worker free + IPN verificado +
cuenta de servicio Firebase como secreto; luego se añade `notify_url`
al botón). Sin ese servidor, cualquier «activación automática» en el
navegador del cliente se podría falsificar. Esto es así a propósito:
sin un servidor, cualquier «activación automática» en el navegador del
cliente se podría falsificar. Las reglas de Firestore mantienen
`paidUntil`/`active` como campos que **solo el admin** puede escribir.

## Para activación 100 % automática hace falta un servidor (webhook)

PayPal avisa a un servidor cuando entra un pago; ese servidor verifica
el aviso con PayPal y escribe `paidUntil` en Firestore con una cuenta
de servicio. Dos caminos:

### Opción A — Cloudflare Worker (recomendada, gratis para empezar)
1. Cuenta gratis en Cloudflare → Workers. El plan gratis incluye
   100,000 peticiones/día; Nova TV usaría unas pocas.
2. En PayPal: convierte tu cuenta a **PayPal Business** (gratis) y crea
   una app en developer.paypal.com para obtener Client ID/Secret.
3. Crea botones de **suscripción** PayPal ($4.99/mes, $12.99/3 meses,
   $39.99/año) o usa pagos únicos con `custom_id` = UID del cliente.
4. El Worker recibe el webhook de PayPal, verifica la firma con la API
   de PayPal, y actualiza Firestore vía REST con una **cuenta de
   servicio** de Firebase (clave guardada como secreto en Cloudflare,
   nunca en la app ni en GitHub).
5. Costo: $0/mes al principio. Solo pagas la comisión normal de PayPal
   por transacción.

### Opción B — Firebase Blaze + Cloud Functions
1. Sube el proyecto `nova-tv-a7af8` de Spark a **Blaze** (pago por uso;
   exige tarjeta). Las cuotas gratis se mantienen; con pocos clientes
   la factura sería $0 o centavos, pero un error/abuso podría generar
   cargos: pon una alerta de presupuesto.
2. Cloud Function HTTPS que recibe el webhook de PayPal, verifica y
   escribe `paidUntil` con el Admin SDK.
3. Mismos pasos de PayPal Business/suscripciones de arriba.

## Qué necesito de ti cuando quieras hacerlo
- Cuenta PayPal Business activa: HECHO (colladomarcelo11@gmail.com).
  Nunca compartas tu contraseña ni claves en el chat: van en los
  secretos de Cloudflare/Firebase.
- Decidir: ¿suscripción que se renueva sola o pago único por período?
  La suscripción retiene clientes, pero PayPal cobra comisión y el
  cliente puede cancelarla; el pago único es más simple.
- Con eso yo construyo el webhook y los botones, y el panel Admin
  queda solo para casos especiales y bonos de referidos.

## Referidos (ya activo en la app)
- Cada cuenta tiene código `NOVAxxxxxxx` y enlace
  `https://xatusbetazx17.github.io/nova-tv/?ref=CODIGO`.
- Quien se registra con el enlace queda marcado `referredBy`.
- Cuando ese cliente paga, en tu panel Admin aparece el botón
  **«Dar 7 días al referidor»**: suma 7 días a quien invitó y marca el
  bono como dado (no se puede dar dos veces por el mismo cliente).
- Con el pago automático, ese bono también se podrá dar solo.
