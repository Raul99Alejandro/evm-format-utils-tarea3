# evm-format-utils

Utilidades tipadas para formatear direcciones y montos de tokens EVM en
interfaces Web3. Es el refactor a TypeScript de un par de funciones JavaScript
heredadas, con validación de entradas, errores tipados y aritmética de precisión.

## Uso

```bash
npm install
npm test          # vitest
npm run typecheck # tsc sobre src y test
npm run build     # genera dist/ con los tipos (.d.ts)
```

```ts
import { shortenAddress, formatTokenAmount } from 'evm-format-utils';

shortenAddress('0x1234567890abcdef1234567890abcdef12345678'); // "0x1234...5678"
formatTokenAmount('1500000', 6, { symbol: 'USDC' });          // "1.5 USDC"
formatTokenAmount('123456789012345678901234567890', 18);      // "123456789012.3456"
```

## Antes / después

### Antes: `legacy/format.cjs`

```js
function shortenAddress(a) {
  return a.substring(0, 6) + '...' + a.substring(a.length - 4);
}

function formatToken(amount, decimals, symbol) {
  var n = parseInt(amount) / Math.pow(10, decimals);
  var s = n.toString();
  if (s.indexOf('.') > -1) {
    var parts = s.split('.');
    s = parts[0] + '.' + parts[1].substring(0, 4);
  }
  return symbol ? s + ' ' + symbol : s;
}
```

### Después: `src/format.ts`

API tipada, validada y con aritmética entera. Las firmas:

```ts
function shortenAddress(address: string, options?: ShortenAddressOptions): string;
function formatTokenAmount(
  amount: bigint | string,
  decimals: number,
  options?: FormatTokenAmountOptions,
): string;
```

## Qué cambió y por qué

| Cambio | Motivo |
|--------|--------|
| TypeScript + tipos públicos | Contrato explícito y autocompletado; errores detectados en compilación. |
| Validación de entradas | El `shortenAddress` original no validaba nada y devolvía cadenas corruptas para valores que no eran direcciones; ahora valida el formato (`0x` + 40 hex) y lanza `InvalidAddressError`. |
| Errores tipados | El consumidor puede distinguir cada fallo (`InvalidAddressError`, `InvalidAmountError`, `InvalidDecimalsError`) en lugar de recibir `NaN` o cadenas corruptas. |
| Precisión con `BigInt` | `parseInt(amount) / 10**decimals` opera en coma flotante y pierde dígitos (y cae en notación exponencial con saldos grandes); un saldo de 18 decimales lo nota enseguida. La versión nueva opera en enteros y es exacta. |
| Funciones puras y legibles | Sin `var`, sin mutación implícita; nombres y opciones explícitas. |

## Errores

Las entradas de datos inválidas lanzan errores tipados que heredan de
`FormatError`, así que se pueden capturar por separado o todos juntos:

```ts
import { formatTokenAmount, FormatError } from 'evm-format-utils';

try {
  formatTokenAmount('abc', 6);
} catch (e) {
  if (e instanceof FormatError) {
    // entrada inválida
  }
}
```

Las opciones de presentación mal usadas (`leading`, `trailing` o
`maxFractionDigits` negativos o no enteros) lanzan `RangeError` nativo, porque
son un error de uso de la API y no un dato del token.

## Detalles de comportamiento

- La salida coincide con la versión heredada para las entradas representativas;
  la suite incluye pruebas de paridad que la comparan contra `legacy/format.cjs`.
  Las diferencias restantes son intencionales:
  - Precisión: los saldos que excedían la precisión de coma flotante ahora se
    formatean con exactitud (el original los redondeaba o los mostraba en
    notación científica, p. ej. `1e-18`).
  - Ceros finales: la fracción se normaliza recortando los ceros a la derecha
    (`0.1000` pasa a `0.1`).
- `maxFractionDigits` trunca los decimales sobrantes, no los redondea. Con el
  valor por defecto (4), un monto diminuto puede mostrarse como `0` (por ejemplo
  una unidad base de un token de 18 decimales).
- `shortenAddress` valida el formato hexadecimal, no el checksum EIP-55.
