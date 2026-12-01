export function getEmbedUrl(value: string) {
  const source = (value || '').trim();
  if (!source) return '';

  const youtube = source.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})(?:$|[?&#/])/i,
  );
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube[1]}`;

  const vimeo = source.match(/vimeo\.com\/(?:video\/)?(\d+)(?:$|[?&#/])/i);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  return '';
}
