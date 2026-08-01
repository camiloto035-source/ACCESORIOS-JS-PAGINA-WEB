# Imágenes de productos

Esta carpeta contiene las fotografías de los productos del catálogo. Hoy todos
los productos usan una imagen genérica por categoría (`_placeholder.jpg`).
Para reemplazarlas por las fotos reales no es necesario tocar código.

## Estructura

```
public/images/
├── Cascos/
│   ├── _placeholder.jpg          ← imagen genérica de la categoría
│   ├── ICH-503/
│   │   ├── Negro Mate/
│   │   │   ├── 01.jpg
│   │   │   └── 02.jpg
│   │   ├── Azul/
│   │   └── Rojo/
│   ├── MT-THU/
│   └── SHA-526/
├── Chaquetas/
│   ├── _placeholder.jpg
│   ├── CHA-PRO-TRK/
│   └── CHA-ALP-TSP1/
├── Guantes/
├── Visores/
├── Impermeables/
└── Accesorios/
```

- El **nombre de la subcarpeta del producto** debe coincidir exactamente con el
  campo `code` definido en `src/lib/products.ts` (ej: `ICH-503`).
- El **nombre de la subcarpeta de color** debe coincidir con el nombre del
  color tal como aparece en el array `colors` del producto (ej: `Negro Mate`).
- Puedes subir varias fotos por color (`01.jpg`, `02.jpg`, ...). La primera se
  usa como imagen principal en el catálogo y la ficha del producto.

## Conectar las imágenes a un producto

Una vez subidas las fotos, abrir `src/lib/products.ts` y agregar el campo
`imagesByColor` al producto correspondiente:

```ts
{
  code: "ICH-503",
  // ...resto de campos...
  imagesByColor: {
    "Negro Mate": ["/images/Cascos/ICH-503/Negro Mate/01.jpg", "/images/Cascos/ICH-503/Negro Mate/02.jpg"],
    "Azul":       ["/images/Cascos/ICH-503/Azul/01.jpg"],
    "Rojo":       ["/images/Cascos/ICH-503/Rojo/01.jpg"],
  },
}
```

Si no se especifica `imagesByColor` para un color o producto, se muestra el
`_placeholder.jpg` de la categoría automáticamente.

## Recomendaciones de formato

- Formato: `.jpg` (más liviano) o `.webp`.
- Tamaño recomendado: cuadradas, 1000×1000 px o superior.
- Peso máximo recomendado por imagen: 300 KB (optimizar antes de subir).
- Fondo neutro o transparente para uniformidad visual.
