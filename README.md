# Hvac

## Integracion Claude + Blender (MCP)

Este repo incluye la configuracion necesaria para conectar Claude con Blender
usando el Model Context Protocol (MCP), a traves del proyecto
[blender-mcp](https://github.com/ahujasid/blender-mcp). Esto permite pedirle a
Claude que cree, edite e inspeccione escenas de Blender directamente (util,
por ejemplo, para modelar en 3D sistemas y ductos HVAC).

- Guia completa de instalacion y uso: [`docs/blender-mcp-setup.md`](docs/blender-mcp-setup.md)
- Script de instalacion rapida (Linux/macOS): [`scripts/install-blender-mcp.sh`](scripts/install-blender-mcp.sh)
  (instala `uv` y descarga el addon de Blender a `blender/addon.py`)
- Configuracion del servidor MCP para Claude Code: [`.mcp.json`](.mcp.json)

> Nota: Blender debe correr en tu maquina local con interfaz grafica; esta
> integracion no funciona en un entorno remoto sin GUI.
