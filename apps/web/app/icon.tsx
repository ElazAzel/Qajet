import { ImageResponse } from 'next/og';
import { brandMark } from './lib/brand-mark';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(brandMark({ box: 32, safeZone: false }), size);
}
