type LocalSource = {
  frames: string[];
  durations: number[];
  width: number;
  height: number;
};

export function releaseLocalSource(source: LocalSource | null) {
  source?.frames.forEach(URL.revokeObjectURL);
}

export async function decodeLocalEntry(file: File): Promise<LocalSource> {
  if (file.size > 2 * 1024 * 1024) throw new Error('Use um arquivo de até 2 MB.');
  if (!['image/gif', 'image/webp', 'image/png', 'image/jpeg'].includes(file.type)) throw new Error('Escolha GIF, WebP, PNG ou JPEG.');
  if (typeof ImageDecoder === 'undefined' || !(await ImageDecoder.isTypeSupported(file.type))) {
    throw new Error('Este navegador não decodifica esse formato por quadro. Use Chromium ou o original aprovado.');
  }
  const decoder = new ImageDecoder({ data: await file.arrayBuffer(), type: file.type });
  const frames: string[] = [];
  const durations: number[] = [];
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  try {
    if (!ctx) throw new Error('Não foi possível abrir a prévia local.');
    await decoder.tracks.ready;
    const count = decoder.tracks.selectedTrack?.frameCount ?? 0;
    if (count < 1 || count > 30) throw new Error('Use entre 1 e 30 quadros.');
    for (let index = 0; index < count; index += 1) {
      const { image } = await decoder.decode({ frameIndex: index });
      try {
        const { displayWidth: width, displayHeight: height } = image;
        if (width > 900 || height > 1200 || width * height * count > 10_000_000) {
          throw new Error('Reduza a resolução da prévia local.');
        }
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(image, 0, 0);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
        if (!blob) throw new Error('Não foi possível converter o quadro.');
        frames.push(URL.createObjectURL(blob));
        durations.push((image.duration ?? 180_000) / 1_000 || 180);
      } finally {
        image.close();
      }
    }
    return { frames, durations, width: canvas.width, height: canvas.height };
  } catch (error) {
    frames.forEach(URL.revokeObjectURL);
    throw error;
  } finally {
    decoder.close();
  }
}
