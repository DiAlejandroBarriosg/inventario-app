# Sistema de Inventario

Aplicación web para gestión de inventario con control de préstamos, bodegas y disponibilidad.

## Estructura del proyecto

```
inventario-app/
├── src/
│   ├── db/
│   │   └── InventarioDB.js          ← Capa de base de datos (CRUD)
│   ├── services/
│   │   └── InventarioService.js     ← Lógica de negocio y validaciones
│   ├── state/
│   │   ├── AppContext.js            ← React Context
│   │   ├── actions.js               ← Constantes de acciones
│   │   └── reducer.js               ← Reducer global
│   ├── hooks/
│   │   └── useInventario.js         ← Hook principal (conecta DB + State + UI)
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx          ← Navegación lateral
│   │   │   ├── Toast.jsx            ← Notificaciones
│   │   │   └── Overlay.jsx          ← Wrapper de modales
│   │   ├── dashboard/
│   │   │   └── DashboardView.jsx    ← Vista principal con métricas
│   │   ├── items/
│   │   │   ├── ItemsView.jsx        ← Tabla de artículos con filtros
│   │   │   ├── ItemFormModal.jsx    ← Formulario crear/editar
│   │   │   └── DetailModal.jsx      ← Detalle de artículo
│   │   ├── prestamos/
│   │   │   ├── PrestamosView.jsx    ← Tabla de préstamos activos
│   │   │   └── LendFormModal.jsx    ← Formulario de préstamo
│   │   ├── bodegas/
│   │   │   └── BodegasView.jsx      ← Cards de bodegas
│   │   └── shared/
│   │       ├── Field.jsx            ← Campo de formulario reutilizable
│   │       └── StatusBadge.jsx      ← Badge de estado reutilizable
│   ├── styles/
│   │   ├── variables.css            ← Design tokens (colores, fuentes, radios)
│   │   ├── global.css               ← Reset, animaciones, scrollbar
│   │   ├── sidebar.css              ← Estilos del sidebar
│   │   ├── dashboard.css            ← Estilos del dashboard
│   │   ├── table.css                ← Estilos de tablas
│   │   ├── modal.css                ← Estilos de modales
│   │   └── components.css           ← Botones, inputs, badges, layout
│   ├── App.jsx                      ← Componente raíz
│   └── main.jsx                     ← Punto de entrada
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Compilar para producción
npm run build

# Previsualizar build
npm run preview
```

## Arquitectura por capas

| Capa | Archivo | Responsabilidad |
|------|---------|-----------------|
| **Database** | `db/InventarioDB.js` | Toda la persistencia (CRUD). Actualmente usa `localStorage`. |
| **Service** | `services/InventarioService.js` | Validaciones, cálculos de disponibilidad, estadísticas. |
| **State** | `state/reducer.js` | Reducer + Context para estado global de React. |
| **Hook** | `hooks/useInventario.js` | Conecta DB ↔ State ↔ UI. Expone todas las operaciones. |
| **Components** | `components/` | Componentes puros de presentación. |
| **Styles** | `styles/` | CSS separado por responsabilidad. |

## Base de datos

### Opción actual: localStorage (sin servidor)

La app viene configurada con `localStorage` del navegador. Es suficiente para uso individual y no necesita ningún servidor.

**Limitaciones:**
- Los datos viven solo en TU navegador
- Si borras datos del navegador, se pierden
- No se comparten entre dispositivos

### Migrar a Supabase (base de datos real, GRATIS)

Para una base de datos real con persistencia en la nube:

#### 1. Crear proyecto en Supabase
- Ve a [supabase.com](https://supabase.com) y crea una cuenta gratuita
- Crea un nuevo proyecto

#### 2. Crear las tablas

Ejecuta este SQL en el editor de Supabase:

```sql
-- Tabla de bodegas
CREATE TABLE bodegas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  ubicacion TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de artículos
CREATE TABLE items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre TEXT NOT NULL,
  codigo TEXT DEFAULT '',
  categoria TEXT NOT NULL,
  bodega_id UUID REFERENCES bodegas(id),
  cantidad INTEGER NOT NULL DEFAULT 1,
  descripcion TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabla de préstamos
CREATE TABLE prestamos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  item_id UUID REFERENCES items(id) ON DELETE CASCADE,
  persona TEXT NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  estado TEXT DEFAULT 'activo',
  fecha TIMESTAMP DEFAULT NOW(),
  fecha_devolucion TIMESTAMP
);

-- Bodegas por defecto
INSERT INTO bodegas (nombre) VALUES
  ('Bodega Central'),
  ('Bodega Norte'),
  ('Bodega Sur'),
  ('Bodega Este');
```

#### 3. Instalar el cliente

```bash
npm install @supabase/supabase-js
```

#### 4. Reemplazar InventarioDB.js

Solo necesitas modificar UN archivo (`src/db/InventarioDB.js`):

```javascript
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "TU_SUPABASE_URL",      // Settings > API > Project URL
  "TU_SUPABASE_ANON_KEY"  // Settings > API > anon/public key
);

// ── Items ──
export async function getAllItems() {
  const { data } = await supabase.from("items").select("*").order("created_at", { ascending: false });
  return data || [];
}

export async function insertItem(item) {
  const { data } = await supabase.from("items").insert(item).select().single();
  return data;
}

export async function updateItem(id, updates) {
  const { data } = await supabase.from("items").update(updates).eq("id", id).select().single();
  return data;
}

export async function deleteItem(id) {
  await supabase.from("prestamos").delete().eq("item_id", id);
  await supabase.from("items").delete().eq("id", id);
  return true;
}

// ── Bodegas ──
export async function getAllBodegas() {
  const { data } = await supabase.from("bodegas").select("*").order("created_at");
  return data || [];
}

export async function insertBodega(bodega) {
  const { data } = await supabase.from("bodegas").insert(bodega).select().single();
  return data;
}

export async function deleteBodega(id) {
  await supabase.from("bodegas").delete().eq("id", id);
  return true;
}

// ── Préstamos ──
export async function getAllPrestamos() {
  const { data } = await supabase.from("prestamos").select("*").order("fecha", { ascending: false });
  return data || [];
}

export async function insertPrestamo(prestamo) {
  const { data } = await supabase.from("prestamos").insert(prestamo).select().single();
  return data;
}

export async function returnPrestamo(id) {
  const { data } = await supabase.from("prestamos")
    .update({ estado: "devuelto", fecha_devolucion: new Date().toISOString() })
    .eq("id", id).select().single();
  return data;
}

// ── Utilidades ──
export async function resetAll() {
  await supabase.from("prestamos").delete().neq("id", "");
  await supabase.from("items").delete().neq("id", "");
}

export async function seedDefaults() {
  const { data } = await supabase.from("bodegas").select("id").limit(1);
  if (!data?.length) {
    await supabase.from("bodegas").insert([
      { nombre: "Bodega Central" },
      { nombre: "Bodega Norte" },
      { nombre: "Bodega Sur" },
      { nombre: "Bodega Este" },
    ]);
  }
}
```

> **Nota:** La app ya usa `async/await` en toda la capa de datos,
> por lo que la migración a Supabase es directa — solo cambia este archivo.

### Otras opciones de base de datos

| Opción | Costo | Dificultad | Ideal para |
|--------|-------|------------|------------|
| **localStorage** | Gratis | Ninguna | Uso personal, 1 dispositivo |
| **Supabase** | Gratis (tier básico) | Baja | Equipos pequeños, múltiples dispositivos |
| **Firebase** | Gratis (tier básico) | Baja | Similar a Supabase |
| **PostgreSQL + API** | Variable | Media-Alta | Producción empresarial |

## Despliegue

### Vercel (recomendado, gratis)
```bash
npm install -g vercel
vercel
```

### Netlify (gratis)
```bash
npm run build
# Sube la carpeta dist/ a netlify.com
```

### GitHub Pages
```bash
npm run build
# Sube la carpeta dist/ al branch gh-pages
```
