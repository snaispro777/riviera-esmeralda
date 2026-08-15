# Sistema Local de Control de Licencia Mensual (LIC1)

Documentación técnica de la arquitectura, verificación criptográfica Ed25519, control de acceso y manual de operación del sistema de licencias de **Riviera Esmeralda**.

---

## 1. Arquitectura General

El sistema de control de licencias funciona en modo **monolito autónomo 100% offline**, sin requerir llamadas HTTP a servidores externos ni pasarelas de pago.

- **Manejador Privado (Emisor)**: Genera y firma los códigos utilizando una clave privada Ed25519 (Node.js `node:crypto`).
- **Aplicación Cliente (Verificador)**: Verifica localmente los códigos `LIC1` utilizando únicamente la clave pública PEM (`storage/app/license/public.pem`) mediante `libsodium` (o fallback optimizado en PHP `openssl_verify`).

```text
+------------------------+                        +------------------------------------+
|  Manejador Privado     |                        | Aplicación Cliente (Riviera)       |
|  (Servidor Emisor)     |                        | (Servidor Local en PC del Cliente) |
|                        |                        |                                    |
| - Clave Privada PEM    |                        | - Clave Pública PEM                |
| - Emisión de LIC1      | --(Código enviado)-->  | - LicenseVerifierService (Ed25519) |
| - Base de Datos SQLite |  vía Yape / Whatsapp   | - EnsureValidLicense Middleware    |
+------------------------+                        +------------------------------------+
```

---

## 2. Formato del Código (`LIC1`)

El formato conceptual y binario sigue estrictamente la especificación del manejador:

```text
LIC1.<payload-base64url>.<signature-base64url>
```

### Ejemplo de Payload JSON Canónico:
```json
{
  "clientId": "CAPSUR-001",
  "expiresAt": "2026-10-15T23:59:59-05:00",
  "installationId": "RIVIERA-ESMERALDA-8F31A2C9",
  "issuedAt": "2026-09-15T15:30:00-05:00",
  "licenseId": "LIC-8F31A2C9",
  "sequence": 4,
  "startsAt": "2026-09-15T00:00:00-05:00",
  "version": 1
}
```

- **Serialización Canónica**: Claves ordenadas alfabéticamente (`ksort($payload)`), sin espacios superfluos, barras inclinadas escapadas ni caracteres unicode convertidos (`JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE`).
- **Codificación Base64URL**: Sin caracteres de relleno (`=`), sustituyendo `+` por `-` y `/` por `_`.

---

## 3. Identificador de Instalación (`installationId`)

Cada equipo cliente posee un identificador persistente único:

```text
RIVIERA-ESMERALDA-8F31A2C9
```

- Se genera automáticamente la primera vez que se ejecuta la aplicación.
- Se almacena de forma persistente en `storage/app/license/installation_id`.
- Se mantiene inalterado frente a reinicios del sistema operativo Windows o actualizaciones ordinarias.
- Permite vincular todos los códigos contractuales emitidos a ese equipo específico.

---

## 4. Estados y Jerarquía de Avisos

El estado de la licencia se calcula dinámicamente en la zona horaria `America/Lima`:

| Estado | Significado | Comportamiento en la App |
| :--- | :--- | :--- |
| `ACTIVE` | Vigencia mayor a 5 días | Sin avisos. Acceso completo a todas las funciones. |
| `EXPIRING` | Entre 5 y 1 día restante | Muestra banner visual (Nivel 1: Informativo a 5 días, Nivel 2: Preventivo a 3 días). |
| `EXPIRES_TODAY` | Último día de vigencia | Banner/Diálogo destacado (Nivel 3). Acceso permitido hasta las 23:59:59. |
| `EXPIRED` | Fecha de vencimiento superada | Redirección obligatoria a la pantalla de bloqueo `/license/expired`. |
| `INVALID` | Firma inválida o reloj alterado | Bloqueo inmediato con mensaje técnico comprensible. |
| `NOT_CONFIGURED` | Primera instalación sin código | Solicita código inicial de activación. |

---

## 5. Control de Acceso y Rutas Protegidas

El middleware `EnsureValidLicense` restringe las peticiones a nivel de servidor:

### Rutas Permitidas en Bloqueo:
- `login`, `logout`
- `license.expired` (`GET /license/expired`)
- `license.activate` (`POST /license/activate`)
- `license.installation_id` (`GET /license/installation-id`)
- `settings.license` (`GET /settings/license`)
- `/up` (Ruta de salud)

### Rutas Bloqueadas en Estado `EXPIRED` / `INVALID` / `NOT_CONFIGURED`:
- Dashboard operativo (`/dashboard`)
- Módulo de Tours (`/tours`, `/tours/*`)
- Módulo de Empleados (`/employees`, `/employees/*`)
- Módulo de Clientes y Reservaciones (`/customers`, `/reservations`, `/calendar`)
- Boletas Electrónicas y Reportes (`/tickets`, `/reports`)
- Endpoints POST / PUT / DELETE de mutación de datos (Responde HTTP 403 JSON en peticiones AJAX).

> **Nota**: Ningún dato del negocio es eliminado, modificado o cifrado. Todos los registros permanecen intactos en la base de datos MySQL.

---

## 6. Guía Rápida para el Administrador (Paso a Paso)

### Primera Instalación:
1. Abrir la aplicación cliente en la PC del cliente.
2. Si aparece la pantalla de licencia no configurada, copiar el **`installationId`** (ej: `RIVIERA-ESMERALDA-8F31A2C9`).
3. Registrar el `installationId` en el manejador privado emisor.
4. Generar la licencia inicial en el manejador y copiar el código completo `LIC1...`.
5. Pegar el código en la pantalla de la aplicación y hacer clic en **Activar renovación**.
6. Confirmar la fecha de vencimiento y el desbloqueo inmediato.

### Renovación Mensual:
1. El cliente realiza el abono por Yape o banco y envía la constancia.
2. Confirmar el abono en la cuenta bancaria.
3. Registrar el pago en el manejador privado para incrementar la secuencia (ej. secuencia `#2`).
4. Copiar el código emitido `LIC1...` y enviárselo al cliente.
5. El cliente pega el código en `Configuración -> Licencia` (o en la pantalla de bloqueo si ya venció).
6. Al hacer clic en **Activar renovación**, la aplicación se desbloquea inmediatamente sin reiniciar el servidor.

---

## 7. Variables de Configuración (`.env`)

```env
LICENSE_CLIENT_ID=CAPSUR-001
LICENSE_PUBLIC_KEY_PATH=storage/app/license/public.pem
LICENSE_CONTACT_NAME="Soporte Riviera Esmeralda"
LICENSE_CONTACT_PHONE="+51900000000"
LICENSE_TIMEZONE=America/Lima
LICENSE_WARNING_DAYS=5,3,0
```
