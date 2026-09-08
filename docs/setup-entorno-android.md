# Setup del entorno Android (Windows, sin Android Studio)

Instalado el 2026-08-16 en la VM `W11-DOTNET-DEV`, con herramientas de línea de comandos únicamente (sin Android Studio), porque `winget` no puede completar instaladores `.msi` que piden elevación UAC en sesiones no interactivas.

> **Actualización (2026-09-08)**: la app móvil pasa de Angular + Capacitor a React Native CLI bare (ver `CLAUDE.md` → "Arquitectura"). JDK 21, Android SDK, variables de entorno y licencias de este documento **siguen vigentes tal cual** — React Native CLI bare también compila con Gradle sobre una carpeta `android/` nativa. Lo único que queda obsoleto es la sección "Comandos de referencia" de más abajo (específica de Capacitor) y la mención a `@capacitor/android` como motivo de exigir JDK 21.

## JDK — Eclipse Temurin **21** (no 17)

`@capacitor/android` 7.x exige `sourceCompatibility`/`targetCompatibility` = Java 21 (falla con "invalid source release: 21" en JDK 17). Se instaló como **zip portable** (no el instalador `.msi`, que requiere UAC):

- Ubicación: `C:\Java\jdk-21.0.12+8`
- Descarga: `https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse?project=jdk` (siempre resuelve a la última 21 estable)
- `JAVA_HOME` = `C:\Java\jdk-21.0.12+8` (variable de usuario, persistente)

Queda también `C:\Java\jdk-17.0.20+8` instalado por si algún día hace falta (no se usa).

## Android SDK — solo command-line tools (sin Android Studio)

- Ubicación: `C:\Android\Sdk`
- `cmdline-tools` descargado de `https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip`, extraído y renombrado a `C:\Android\Sdk\cmdline-tools\latest` (la herramienta lo exige con ese nombre exacto de subcarpeta).
- Paquetes instalados vía `sdkmanager`: `platform-tools`, `platforms;android-36`, `build-tools;36.0.0` (versiones que pide `variables.gradle` del proyecto Capacitor) + `build-tools;35.0.0` (lo bajó Gradle solo en el primer build).
- Licencias aceptadas todas (`sdkmanager --licenses`).
- `ANDROID_HOME` = `ANDROID_SDK_ROOT` = `C:\Android\Sdk` (variables de usuario, persistentes).

## Variables de entorno persistentes (nivel usuario)

```
JAVA_HOME        = C:\Java\jdk-21.0.12+8
ANDROID_HOME     = C:\Android\Sdk
ANDROID_SDK_ROOT  = C:\Android\Sdk
PATH             += C:\Java\jdk-21.0.12+8\bin
                     C:\Android\Sdk\cmdline-tools\latest\bin
                     C:\Android\Sdk\platform-tools
```

**Importante:** estas variables se escribieron en el registro de Windows (persisten entre reinicios), pero **una terminal ya abierta no las recarga sola** — hace falta abrir una terminal/sesión nueva para que `java`, `adb`, `sdkmanager` estén disponibles sin especificar la ruta completa.

## Comandos de referencia

```powershell
# Compilar el APK debug
cd C:\Users\nico\source\repos\MonsterTracker\frontend
npx ng build
npx cap sync android
cd android
.\gradlew.bat assembleDebug
# APK resultante: android\app\build\outputs\apk\debug\app-debug.apk

# Instalar en un dispositivo conectado (adb debe verlo con `adb devices`)
adb install -r app\build\outputs\apk\debug\app-debug.apk
# o, todo en un paso (build + sync + install + abrir la app):
npx cap run android
```

## Angular CLI global

Instalado con `npm install -g @angular/cli` (v22.1.4 al momento del setup).
