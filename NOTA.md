# Nota de entrega - Tarea 3 (refactor a TypeScript)

Qué se pedía. Tomar una función sencilla y refactorizarla para mejorar su
legibilidad, añadiendo una pequeña mejora (validación de entradas y manejo de
errores) y convirtiéndola a TypeScript con sus tipos. Entregar antes/después y
una nota de cambios, sin romper la funcionalidad.

Qué elegí. Como no se entregaba un código base, partí de un módulo realista de
utilidades para UI Web3: `shortenAddress` (acortar una dirección) y `formatToken`
(formatear un monto de token). El "antes" está en `legacy/format.cjs`; el
"después", tipado, en `src/`.

Qué cambió y por qué.
- TypeScript con tipos públicos: contrato explícito y errores detectados en compilación.
- Validación y errores tipados (`InvalidAddressError`, `InvalidAmountError`,
  `InvalidDecimalsError`): el legacy no validaba nada y devolvía `NaN` o cadenas corruptas.
- Precisión con `BigInt`: el legacy hacía `parseInt(x) / 10**decimals`, que opera
  en coma flotante y pierde dígitos; un saldo de 18 decimales lo nota enseguida.
  La versión nueva opera en enteros y es exacta.
- Legibilidad: funciones puras, sin `var`, nombres y opciones explícitas.

Compatibilidad. Para las entradas representativas la salida coincide con el
original (lo verifican pruebas de paridad). Las diferencias restantes son mejoras
intencionales (precisión exacta y recorte de ceros finales), documentadas en el
README.

Pruebas. `npm test` (16 casos, con paridad y validación), `npm run typecheck`
(cubre src y test) y `npm run build`. El repositorio incluye un workflow de
GitHub Actions que ejecuta los tres en cada push.

Antes/después y tabla de cambios completa en el README.
