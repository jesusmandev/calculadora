# 🧮 Calculadora Style

Una calculadora web con diseño moderno, animaciones fluidas y funcionalidades avanzadas.

![Calculadora ](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Características

- **🎨 Diseño Elegante**: Interfaz inspirada en MIUI con colores pastel y bordes redondeados
- **📱 100% Responsive**: Se adapta perfectamente a cualquier tamaño de pantalla
- **⌨️ Soporte de Teclado**: Usa tu teclado físico para operar la calculadora
- **📊 Historial**: Guarda las últimas 60 operaciones con persistencia en localStorage
- **🎭 Animaciones Suaves**: Transiciones fluidas con curvas de easing personalizadas
- **🔢 Precedencia de Operadores**: Respeta el orden correcto (× ÷ antes que + −)
- **🌙 Feedback Visual**: Efectos hover y presión en todos los botones
- **♿ Accesibilidad**: Etiquetas ARIA y navegación por teclado

## 🚀 Demo

Simplemente abre `index.html` en tu navegador favorito. No requiere instalación ni dependencias.

## 🎯 Operaciones Disponibles

### Operaciones Básicas
- ➕ Suma
- ➖ Resta
- ✖️ Multiplicación
- ➗ División

### Funciones Especiales
- **AC**: Limpiar todo
- **±**: Cambiar signo (positivo/negativo)
- **%**: Convertir a porcentaje (dividir entre 100)
- **⌫**: Borrar último dígito
- **=**: Calcular resultado

## ⌨️ Atajos de Teclado

| Tecla | Acción |
|-------|--------|
| `0-9` | Dígitos |
| `.` | Punto decimal |
| `+` | Suma |
| `-` | Resta |
| `*` | Multiplicación |
| `/` | División |
| `Enter` o `=` | Igual |
| `Backspace` | Borrar |
| `Escape` | Limpiar (AC) |
| `%` | Porcentaje |

## 📁 Estructura del Proyecto

```
calculadora-miui/
│
├── index.html          # Estructura HTML
├── styles.css          # Estilos y animaciones
├── script.js           # Lógica de la calculadora
├── README.md           # Este archivo
└── LICENSE.txt         # Licencia MIT
```

## 🛠️ Tecnologías

- **HTML5**: Estructura semántica
- **CSS3**: Variables CSS, Grid Layout, Flexbox, Animaciones
- **JavaScript (ES6+)**: Vanilla JS sin dependencias
- **localStorage**: Persistencia del historial

## 💡 Características Técnicas

### Sistema de Estados
La calculadora utiliza una máquina de estados con dos modos:
- **TYPING**: Modo de escritura (expresión grande, resultado oculto)
- **RESULT**: Modo resultado (expresión pequeña arriba, resultado grande abajo)

### Evaluador de Expresiones
Evalúa expresiones respetando la precedencia de operadores:
1. Primero resuelve multiplicaciones y divisiones (de izquierda a derecha)
2. Luego resuelve sumas y restas (de izquierda a derecha)

### Sistema de Tokens
Las expresiones se representan como arrays de tokens:
```javascript
['12', '+', '5', '×', '3']  // Resultado: 27 (no 51)
```

## 🎨 Personalización

### Colores
Puedes modificar los colores editando las variables CSS en `styles.css`:

```css
:root {
  --screen-bg:      #1a1a2e;     /* Fondo de pantalla */
  --btn-num-bg:     #f0f4f8;     /* Botones numéricos */
  --btn-op-bg:      #dbeafe;     /* Botones operadores */
  --btn-eq-bg:      linear-gradient(145deg, #60a5fa, #3b82f6);
  --box-bg:         #ffffff;     /* Fondo del recuadro */
  /* ... más variables */
}
```

### Tamaños
Ajusta el tamaño del recuadro y padding:

```css
:root {
  --box-radius:     32px;        /* Bordes redondeados */
  --box-padding:    28px;        /* Espaciado interno */
}
```

## 🌐 Compatibilidad

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Opera 76+
- ✅ Móviles (iOS Safari, Chrome Mobile)

## 📱 Responsive

La calculadora se adapta automáticamente:
- **Desktop**: Recuadro centrado con efectos hover
- **Tablet**: Ajuste de espacios y tamaños
- **Mobile**: Panel de historial desde abajo, botones optimizados

Breakpoints:
- `420px`: Diseño mobile
- `340px`: Pantallas muy pequeñas

## 🔧 Uso

1. **Clonar o descargar** el proyecto
2. **Abrir** `index.html` en tu navegador
3. **¡Listo!** No requiere compilación ni instalación

### Uso Básico

```
1. Escribe números con los botones o teclado
2. Presiona operadores (+, -, ×, ÷)
3. Presiona = o Enter para calcular
4. Usa AC para limpiar
5. Clic en el ícono de reloj para ver historial
```

## 📊 Historial

- Almacena las últimas **60 operaciones**
- Persiste entre sesiones (localStorage)
- Click en cualquier operación para recargarla
- Botón de limpiar historial
- Panel deslizante suave

## 🐛 Manejo de Errores

La calculadora maneja correctamente:
- ✅ División por cero (muestra "Error")
- ✅ Números muy largos (limitados a 15 dígitos)
- ✅ Múltiples puntos decimales (ignora duplicados)
- ✅ Operadores consecutivos (reemplaza el anterior)
- ✅ Resultados con precisión de 12 dígitos

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Para cambios importantes:

1. Fork el proyecto
2. Crea una rama (`git checkout -b feature/mejora`)
3. Commit tus cambios (`git commit -am 'Añadir mejora'`)
4. Push a la rama (`git push origin feature/mejora`)
5. Abre un Pull Request

## 📝 Licencia

Este proyecto está bajo la Licencia MIT. Ver archivo `LICENSE.txt` para más detalles.

## 👨‍💻 Autor

Jesús Martínez

Creado  para la comunidad

## 🙏 Agradecimientos

- Diseño inspirado en **MIUI/Xiaomi**
- Fuente: **Nunito** de Google Fonts
- Iconos: SVG personalizados

## 📞 Soporte

¿Encontraste un bug? ¿Tienes una sugerencia?
- Abre un issue en el repositorio
- Contacta al autor

---

**¡Disfruta calculando!** 🎉