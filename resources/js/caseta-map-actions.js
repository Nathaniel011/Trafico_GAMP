export function setupMapActions(frame, map) {
    const fullscreen = frame.querySelector('[data-fullscreen]');
    const save = frame.querySelector('[data-save-map]');
    const status = frame.querySelector('[data-export-status]');

    fullscreen.addEventListener('click', async () => {
        try {
            if (frame.classList.contains('is-expanded')) frame.classList.remove('is-expanded');
            else if (document.fullscreenElement === frame) await document.exitFullscreen();
            else if (frame.requestFullscreen) await frame.requestFullscreen();
            else frame.classList.toggle('is-expanded');
            syncSize();
        } catch {
            frame.classList.add('is-expanded');
            syncSize();
        }
    });
    function syncSize() {
        const expanded = document.fullscreenElement === frame || frame.classList.contains('is-expanded');
        fullscreen.textContent = expanded ? 'Salir de pantalla completa' : 'Pantalla completa';
        fullscreen.setAttribute('aria-pressed', String(expanded));
        requestAnimationFrame(() => map.invalidateSize({ pan: false }));
    }
    document.addEventListener('fullscreenchange', syncSize);
    save.addEventListener('click', async () => {
        save.disabled = true;
        try {
            let handle;
            if (typeof window.showSaveFilePicker === 'function') {
                try {
                    handle = await window.showSaveFilePicker({
                        suggestedName: 'mapa-de-casetas.png',
                        types: [{ description: 'Imagen PNG', accept: { 'image/png': ['.png'] } }]
                    });
                } catch (error) {
                    if (!['SecurityError', 'NotAllowedError', 'NotSupportedError'].includes(error.name)) throw error;
                }
            }
            status.textContent = 'Preparando la captura…';
            const { toBlob } = await import('html-to-image');
            const container = map.getContainer();
            const tiles = Array.from(container.querySelectorAll('.leaflet-tile'));
            if (!tiles.length || tiles.some(tile => !tile.complete || !tile.naturalWidth)) {
                status.textContent = 'Espere a que termine de cargar el mapa y vuelva a intentarlo.';
                return;
            }
            const blob = await toBlob(container, { pixelRatio: 1, filter: node => !node.classList?.contains('leaflet-control-zoom') });
            if (!blob) throw new Error();
            if (handle) {
                const file = await handle.createWritable();
                await file.write(blob);
                await file.close();
                status.textContent = 'Captura guardada.';
            } else {
                const link = document.createElement('a');
                const url = URL.createObjectURL(blob);
                link.href = url;
                link.download = 'mapa-de-casetas.png';
                frame.append(link);
                link.click();
                link.remove();
                setTimeout(() => URL.revokeObjectURL(url), 60000);
                status.textContent = 'Descarga iniciada.';
            }
        } catch (error) {
            status.textContent = error.name === 'AbortError' ? '' : 'No se pudo guardar la captura. Vuelva a intentarlo.';
        } finally {
            save.disabled = false;
        }
    });
}
