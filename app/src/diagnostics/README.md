# Removable Live Diagnostics Module

This module is **100% self-contained and stateless** (logs reset on every page relaunch).

## How to Cleanly Remove Later
When you prompt `"remove the logs functionality"`, only these tiny steps are needed:
1. Delete `src/diagnostics/`
2. Remove the `diagnosticsStore.installGlobalHooks()` + `DiagnosticsErrorBoundary` wrapper in `src/main.tsx`
3. Remove `<DiagnosticsOverlay />` in `src/App.tsx` (and the optional `diagnosticsStore.updateSnapshot(...)` telemetry push in `WorldScene.ts` / `InteriorScene.ts`)
