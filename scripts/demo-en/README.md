<!-- Origen: ALIVE, dic 2026 -->
# Versión en inglés de las demos de ATP y Group RL

Genera `public/demo-atp/en/` y `public/demo-grouprl/en/` a partir de las demos en castellano, y agrega el botón de idioma en las dos versiones.

```bash
cd public && python3 ../scripts/demo-en/build.py .
```

- `tr.py` recorre HTML y JavaScript y cambia solo los textos visibles; el código queda igual.
- `atp-a.txt` y `rl-a.txt` tienen las traducciones (número de frase | texto en inglés), según el orden de `k-atp.json` y `k-rl.json`.
- `rules.py` resuelve frases repetidas (familias, «N subfamilias», «Cotizar …»). `familias.json` trae los nombres en inglés de las familias.
- Si se cambia un texto de la demo en castellano, el script lo lista como «sin traducir»: hay que sumarlo a `EXTRA` en `build.py` o a los archivos de traducción.
