import { useCallback } from 'react';

// При гидратации картинка из кеша может быть уже загружена.
// Маска использует выбранный браузером вариант srcSet и обновляется при смене DPR.
export function usePhotoMask() {
  return useCallback((image: HTMLImageElement | null) => {
    if (!image) return;
    const sync = () => {
      if (image.currentSrc && image.naturalWidth)
        image.parentElement?.style.setProperty('--photo', `url("${image.currentSrc}")`);
    };
    image.addEventListener('load', sync);
    sync();
    return () => image.removeEventListener('load', sync);
  }, []);
}
