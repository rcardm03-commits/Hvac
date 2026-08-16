# Conectar Claude con Blender via MCP

Esta guia explica como conectar Claude (Claude Code o Claude Desktop) con Blender
usando [blender-mcp](https://github.com/ahujasid/blender-mcp), un servidor MCP
(Model Context Protocol) que expone Blender como una herramienta que Claude puede
controlar: crear/editar objetos, ejecutar scripts de Python, importar assets de
Poly Haven, generar modelos con Hyper3D/Rodin, etc.

La integracion tiene dos mitades que corren en la maquina donde tienes Blender
instalado (esto **no** funciona desde un entorno remoto sin GUI, ya que Blender
necesita abrirse localmente):

1. Un **addon de Blender** (`addon.py`, publicado en
   [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp)) que abre un
   socket local y expone las operaciones de la escena.
2. Un **servidor MCP** (`uvx blender-mcp`) que Claude lanza y que habla con ese
   addon por el socket.

## 1. Requisitos previos

- Blender 3.0 o superior.
- Python 3.10 o superior.
- El gestor de paquetes [`uv`](https://docs.astral.sh/uv/) (necesario para `uvx`).

## 2. Instalar `uv` y descargar el addon

Puedes usar el script de conveniencia de este repo, que instala `uv` y
descarga `addon.py` a `blender/addon.py`:

```bash
./scripts/install-blender-mcp.sh
```

Instalar `uv` manualmente:

```bash
# macOS
brew install uv

# Linux
curl -LsSf https://astral.sh/uv/install.sh | sh

# Windows (PowerShell)
powershell -c "irm https://astral.sh/uv/install.ps1 | iex"
```

> **Importante:** usa el instalador oficial, no `pip install uv`, porque puede
> dejar el comando `uvx` mal configurado.

Si un cliente MCP con interfaz grafica falla con `spawn uvx ENOENT`, busca la
ruta completa con `which uvx` (macOS/Linux) o `where uvx` (Windows) y usala en
la configuracion en vez de `uvx` a secas.

## 3. Instalar el addon en Blender

1. Corre `./scripts/install-blender-mcp.sh` (o descarga `addon.py` manualmente
   desde [ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp/blob/main/addon.py)).
2. En Blender, ve a `Edit > Preferences > Add-ons > Install...`.
3. Selecciona el archivo `blender/addon.py` descargado en el paso 1.
4. Activa la casilla junto a **"Interface: Blender MCP"**.
5. En la vista 3D pulsa `N` para abrir el panel lateral y abre la pestana
   **BlenderMCP**.
6. (Opcional) activa "Poly Haven" si quieres poder pedirle a Claude que
   descargue assets/HDRIs.
7. Pulsa **"Connect to Claude"**. Blender queda escuchando en
   `localhost:9876` por defecto.

No ejecutes `uvx blender-mcp` manualmente en una terminal: el cliente MCP
(Claude) es quien debe lanzar ese proceso.

## 4. Configurar el cliente MCP

### Claude Code (este repo)

Ya incluye [`.mcp.json`](../.mcp.json) en la raiz:

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": ["blender-mcp"]
    }
  }
}
```

Al abrir este repo con Claude Code, el servidor `blender` aparecera disponible
automaticamente (puede pedir confirmacion para aprobarlo la primera vez).

### Claude Desktop

Edita `claude_desktop_config.json` y agrega el mismo bloque `mcpServers.blender`:

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": ["blender-mcp"]
    }
  }
}
```

Si quieres fijar la version de Python usada por `uvx`:

```json
{
  "mcpServers": {
    "blender": {
      "command": "uvx",
      "args": ["--python", "3.11", "blender-mcp"],
      "env": { "UV_PYTHON_PREFERENCE": "only-managed" }
    }
  }
}
```

Reinicia Claude Desktop despues de editar el archivo.

## 5. Verificar la conexion

Con Blender abierto y el addon en estado "Connected", pidele a Claude algo como:

> "Lista los objetos de la escena actual de Blender"

o

> "Crea un cubo en el origen y ponle un material rojo"

Si Claude responde con la lista de objetos o el cubo aparece en Blender, la
conexion funciona.

## Variables de entorno opcionales

```bash
export BLENDER_HOST='localhost'
export BLENDER_PORT=9876
export DISABLE_TELEMETRY=true
```

## Solucion de problemas

- **Fallo de conexion:** confirma que el addon muestra "Connected" en el panel
  lateral de Blender; si no, reinicia Blender y el cliente MCP.
- **Timeouts:** divide peticiones complejas en pasos mas pequenos.
- **Primer comando lento:** es normal, los siguientes suelen ir mas rapido.
- **`execute_blender_code` ejecuta Python arbitrario:** guarda tu trabajo antes
  de pedirle a Claude que ejecute codigo en la escena.
- Corre **una sola instancia** del servidor MCP a la vez (no Claude Desktop y
  Cursor simultaneamente contra el mismo Blender).

## Origen y licencia

El addon (`addon.py`) y el paquete `blender-mcp` provienen de
[ahujasid/blender-mcp](https://github.com/ahujasid/blender-mcp) (MIT License,
© Siddharth Ahuja). Ese repositorio no se vendoriza aqui: el script de
instalacion descarga siempre la ultima version. Consultalo para
actualizaciones o para reportar problemas del addon.
