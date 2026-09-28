# CFE Consumo

App móvil (Android/iOS, Expo + React Native + TypeScript) para llevar el control semanal
del consumo eléctrico de **dos medidores de CFE**, simular el costo del bimestre en
curso con tu propia tarifa, y ver el historial en gráficas. Los datos se guardan en
Firebase Firestore para que se sincronicen entre tus celulares.

## Qué incluye

- **Onboarding**: crea tu "hogar" (para sincronizar entre dispositivos) y da de alta
  tus medidores con los datos de tu último recibo (fecha de corte, lectura acumulada,
  y opcionalmente el periodo ya facturado para arrancar tu historial).
- **Inicio**: tarjeta por medidor con consumo acumulado del bimestre actual, costo
  estimado a la fecha, y proyección de consumo/costo al próximo corte, con un
  semáforo (básico / intermedio / excedente).
- **Capturar**: registra la lectura acumulada de tu medidor cada semana; la app
  calcula el consumo de esa semana automáticamente.
- **Historial**: todas tus lecturas por medidor, exportables a CSV, más el
  comparativo estimado-vs-real de cada periodo ya facturado.
- **Gráficas**: consumo semanal, comparativo entre tus dos medidores, y costo real
  por periodo facturado.
- **Ajustes**: edita la tarifa (los precios por escalón, IVA, cargo fijo) con los
  valores exactos de tu recibo, cierra el periodo actual cuando llegue tu recibo
  nuevo (esto guarda la comparación estimado-vs-real y abre el siguiente ciclo),
  agrega/elimina medidores, y comparte tu código de hogar.

## 1. Requisitos

- [Node.js](https://nodejs.org) 18 o superior.
- La app **Expo Go** instalada en tu celular ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)) — es la forma más rápida de probar la app sin compilar nada.
- Una cuenta de Google para crear un proyecto de Firebase (gratis).

## 2. Instalar dependencias

```bash
npm install
```

## 3. Crear tu proyecto de Firebase (una sola vez)

1. Ve a [console.firebase.google.com](https://console.firebase.google.com) y crea un
   proyecto nuevo (el plan gratuito "Spark" es suficiente).
2. Dentro del proyecto, entra a **Compilación → Firestore Database** y crea la base
   de datos (elige cualquier región cercana; modo "producción").
3. En **Reglas** de Firestore, pega el contenido del archivo [`firestore.rules`](./firestore.rules)
   de este repo y publica.
4. En **Configuración del proyecto** (el engrane) → pestaña **General** → sección
   "Tus apps" → agrega una app **Web** (el ícono `</>`). No necesitas Hosting.
5. Copia el objeto `firebaseConfig` que te muestra Firebase.
6. En este proyecto, copia el archivo de ejemplo y pega ahí tus valores reales:

   ```bash
   cp src/firebaseConfig.example.ts src/firebaseConfig.ts
   ```

   Edita `src/firebaseConfig.ts` con los valores de tu proyecto. Este archivo está en
   `.gitignore`: tus llaves nunca se suben al repositorio.

> **Nota de seguridad**: para evitar tener que construir pantallas de login, esta
> app identifica tu "hogar" con un código largo y aleatorio (ver `firestore.rules`).
> Cualquiera que tenga ese código y tu configuración de Firebase podría leer/escribir
> esos datos, así que trátalo como una contraseña: no lo publiques. Para un uso
> puramente personal/familiar esto es suficiente; si más adelante quieres compartirlo
> más ampliamente, lo natural es agregar Firebase Authentication y reglas por usuario.

## 4. Correr la app

```bash
npx expo install --fix   # alinea versiones de paquetes nativos con tu SDK de Expo
npx expo start
```

Escanea el código QR con la app **Expo Go** (Android: desde la app; iOS: desde la
cámara). También puedes presionar `a` (emulador Android) o `i` (simulador iOS) si
los tienes configurados, o `w` para probarla en el navegador.

## 5. Primer uso

1. Al abrir la app por primera vez, toca **"Crear mi hogar"**. Guarda el código que
   te muestra (también queda visible en Ajustes) — lo necesitas para ver los mismos
   datos en otro celular.
2. Da de alta tu **primer medidor**: nombre (ej. "Casa"), la fecha de tu último
   corte, la lectura acumulada del medidor en ese corte, y la tarifa (viene
   precargada con valores de ejemplo — **edítalos con los precios exactos de tu
   recibo**, porque CFE los ajusta mes a mes y varían por región/temporada).
   Si quieres arrancar tu historial con el periodo que ya te facturaron, captura
   también los kWh y el total pagado de ese recibo.
3. Repite para tu **segundo medidor**.
4. En tu otro celular, abre la app, toca **"Ya tengo un código"** y pega el mismo
   código de hogar: verás los mismos medidores y lecturas.

## 6. Uso semanal

- Cada semana, ve a **Capturar**, elige el medidor y anota el número que marca el
  medidor (la lectura acumulada, no el consumo). La app calcula el consumo de la
  semana restando tu lectura anterior.
- En **Inicio** verás, para cada medidor, cuánto llevas consumido en el bimestre
  actual, el costo estimado a la fecha, y la proyección de kWh/costo si tu ritmo de
  consumo se mantiene igual hasta el próximo corte.

## 7. Cuando te llega tu recibo nuevo de CFE

Ve a **Ajustes → tu medidor → "Cerrar periodo"** y captura la fecha del nuevo corte,
la lectura final, los kWh reales y el total pagado. Esto:

- Guarda ese periodo en el historial con la comparación **estimado (app) vs. real
  (CFE)**, visible en Historial y en la gráfica de costos.
- Abre automáticamente tu siguiente ciclo, usando esa fecha y lectura como punto de
  partida.

Aprovecha ese momento para revisar si CFE cambió los precios de tu tarifa y
actualizarlos en "Editar tarifa".

## 8. Cómo se calcula el costo (simulación)

CFE cobra por escalones dentro de tu tarifa doméstica: los primeros kWh del
bimestre ("básico") a un precio, los siguientes ("intermedio") a otro, y todo lo que
exceda ("excedente"/DAC) a un precio más alto y sin subsidio. `src/lib/tariff.ts`
implementa exactamente ese cálculo de forma genérica (los límites y precios son
capturados por ti), así que sirve tanto para una tarifa doméstica normal como para
una tarifa de verano (1A-1F) o DAC — solo cambia los números en Ajustes según tu
recibo. La proyección al corte asume que tu consumo diario promedio hasta hoy se
mantiene el resto del bimestre.

## Estructura del proyecto

```
App.tsx                     Punto de entrada
src/
  types.ts                  Tipos: Meter, Reading, ClosedPeriod, TariffConfig
  firebaseConfig.example.ts Plantilla de configuración de Firebase (copia a firebaseConfig.ts)
  lib/
    firebase.ts             Inicialización de Firebase
    firestoreApi.ts         CRUD de medidores/lecturas/periodos en Firestore
    tariff.ts               Motor de cálculo de costo por escalones
    dates.ts                Utilidades de fechas
    householdCode.ts        Generador del código de hogar
  context/AppDataContext.tsx  Estado global (hogar, medidores, lecturas) en tiempo real
  navigation/index.tsx       Onboarding + pestañas (Inicio, Capturar, Historial, Gráficas, Ajustes)
  screens/                   Una pantalla por archivo
  components/                MeterForm, MeterCard, ui.tsx (Card, Field, Button, etc.)
  theme/colors.ts             Paleta de colores (claro/oscuro)
firestore.rules              Reglas de seguridad de Firestore
```

## Publicar la app en tu celular de forma permanente (opcional)

Mientras usas Expo Go no necesitas compilar nada. Cuando quieras instalarla como una
app normal (ícono propio, sin depender de Expo Go), usa
[EAS Build](https://docs.expo.dev/build/introduction/):

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview   # o --platform ios
```

EAS te da un `.apk`/`.aab` (Android) o build de iOS que puedes instalar directamente
o subir a la tienda.
