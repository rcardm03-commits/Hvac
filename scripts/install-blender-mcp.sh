#!/usr/bin/env bash
# Instala los requisitos para conectar Claude con Blender via MCP (blender-mcp).
# Debe ejecutarse en la maquina LOCAL donde corre Blender (no en un entorno remoto/headless).
set -euo pipefail

if command -v uv >/dev/null 2>&1; then
  echo "uv ya esta instalado: $(uv --version)"
else
  echo "Instalando uv..."
  case "$(uname -s)" in
    Darwin)
      if command -v brew >/dev/null 2>&1; then
        brew install uv
      else
        curl -LsSf https://astral.sh/uv/install.sh | sh
      fi
      ;;
    Linux)
      curl -LsSf https://astral.sh/uv/install.sh | sh
      ;;
    *)
      echo "SO no reconocido automaticamente. Instala uv manualmente: https://docs.astral.sh/uv/getting-started/installation/"
      exit 1
      ;;
  esac
fi

UVX_PATH="$(command -v uvx || true)"
if [ -z "$UVX_PATH" ]; then
  echo "uvx no quedo en el PATH de esta shell todavia. Reabre la terminal o agrega ~/.local/bin al PATH."
else
  echo "uvx disponible en: $UVX_PATH"
fi

ADDON_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/blender"
ADDON_PATH="$ADDON_DIR/addon.py"
mkdir -p "$ADDON_DIR"
echo "Descargando el addon de Blender (ahujasid/blender-mcp)..."
curl -LsSf https://raw.githubusercontent.com/ahujasid/blender-mcp/main/addon.py -o "$ADDON_PATH"
echo "Addon guardado en: $ADDON_PATH"

cat <<EOF

Siguientes pasos (manuales, dentro de Blender y del cliente MCP):

1. Abre Blender -> Edit > Preferences > Add-ons > Install...
   y selecciona el archivo: $ADDON_PATH
2. Activa la casilla "Interface: Blender MCP".
3. En la vista 3D, pulsa N para abrir el panel lateral y ve a la pestana "BlenderMCP".
4. Pulsa "Connect to Claude" (deja Blender abierto, el addon corre el servidor MCP).
5. En Claude Code, el archivo .mcp.json de este repo ya declara el servidor "blender".
   Si usas Claude Desktop, agrega el mismo bloque a claude_desktop_config.json
   (ver docs/blender-mcp-setup.md).
6. Verifica la conexion pidiendole a Claude que liste los objetos de la escena actual.

Ver docs/blender-mcp-setup.md para el detalle completo y solucion de problemas.
EOF
