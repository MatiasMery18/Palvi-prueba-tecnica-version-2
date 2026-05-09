# Palvi Sales Dashboard

Reporte ejecutivo de métricas B2B SaaS para el Jefe de Ventas.

## Correr localmente

```bash
npm install
cp metrics.json public/metrics.json   # si no está ya ahí
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

---

## Decisiones técnicas

**Stack:** Vite + React + TypeScript + Recharts + CSS variables (sin librería de UI).
Elegí no usar una librería de componentes (MUI, Shadcn, etc.) para mantener control fino del diseño (jerarquía, espaciado y tipografía) y poder adaptar el look a un uso ejecutivo: paleta suave, alto foco en legibilidad y modo claro/oscuro.

**Tema (claro/oscuro):**
- Toggle en el header y persistencia en `localStorage` con la clave `palvi-theme`.
- Por defecto respeta `prefers-color-scheme` si no hay preferencia guardada.

**Jerarquía de la información:**
El Jefe de Ventas tiene 5 minutos. La pantalla responde a esa restricción:
1. **Foco de hoy** (alertas automáticas): lo más urgente arriba. Si el response time superó 60 min o el win rate cayó 10 puntos, aparece primero y en rojo. La lógica en `analytics.ts` evalúa cada dataset independientemente.
2. **KPIs de la semana**: 6 números con delta vs semana anterior, coloreados según el campo `direction` del metadata (no hardcodeado por nombre de métrica).
3. **Embudo**: barras comparativas semana actual vs anterior. El cuello de botella se ve de inmediato.
4. **Tendencias 30 días**: líneas con promedio de referencia y badge de tendencia automático.
5. **Soporte**: separado porque es un dominio distinto al pipeline.

**Lógica de alertas (`computeAlerts`):**
Cada alerta evalúa una condición sobre los últimos 7 días comparado con los 7 anteriores. Los umbrales están fundamentados: 60 min de response time es el límite conocido en B2B (pasado ese punto la tasa de conexión cae dramáticamente), 10pp de caída en win rate es señal de problema sistémico. Las alertas se ordenan: critical → warning → good.

**Manejo de nulls:**
`avg_response_time_min` y `avg_deal_cycle_days` pueden ser null en días sin leads/deals cerrados. `avgMetric` filtra nulls antes de calcular; los gráficos usan `connectNulls={false}` para no dibujar líneas falsas entre puntos vacíos.

**Selector de datasets:**
Cada cambio dispara `setAnimKey`, que re-monta el `<main>` con animaciones de entrada. El usuario ve claramente que el contenido cambió.

---

## Segunda iteración

**1. Drill-down de alertas.**
Hoy las alertas son informativas. Lo siguiente sería que al hacer click en "Win rate cayó 12 puntos" se abriera un panel con detalle: qué días específicos bajó, si correlaciona con más deals perdidos o menos creados. Eso convierte la alerta en punto de partida de investigación.

**2. Selector de ventana temporal.**
Hoy todo está fijo en 7 días (comparación) y 30 días (tendencias). Un toggle "7d / 30d / 90d" permitiría ver si un problema es puntual o estructural. No lo incluí en la primera iteración porque quería que la app tuviera una opinión sobre qué mirar, no un panel de control genérico.
