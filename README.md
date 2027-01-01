# Mis finanzas

App web para anotar gastos e ingresos en guaraníes: se escribe el monto, se toca el concepto y queda guardado.

- Funciona sin internet y se instala en el iPhone desde Safari: Compartir, "Agregar a inicio".
- Los datos viven solo en el teléfono (IndexedDB). En este repositorio no hay ningún dato personal.
- No usa servidores, cuentas ni librerías externas. Son archivos sueltos, sin compilación.

| Archivo | Qué hace |
| --- | --- |
| `index.html` | La app: pantallas, estilos y lógica |
| `datos.js` | Base de datos local |
| `icons.js` | Íconos [Phosphor](https://phosphoricons.com) (licencia MIT) |
| `sw.js` | Copia para abrir sin internet |
| `manifest.webmanifest` | Nombre e ícono al instalar |

## Publicar

Settings, Pages, "Deploy from a branch", rama `main`, carpeta `/ (root)`.
