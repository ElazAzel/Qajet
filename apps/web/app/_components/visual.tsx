import type { ComponentProps } from 'react';

type Props = Pick<ComponentProps<'img'>, 'className' | 'onLoad'> & {
  asset: string;
  sizes: string;
  height?: number;
  priority?: boolean;
  smallOnly?: boolean;
};

export function Visual({
  asset,
  sizes,
  height = 640,
  priority = false,
  smallOnly = false,
  ...props
}: Props) {
  const base = '/visual/' + asset;
  return (
    <img
      {...props}
      alt=""
      draggable={false}
      width={640}
      height={height}
      src={base + '-640.webp'}
      srcSet={smallOnly ? undefined : base + '-640.webp 640w, ' + base + '-1280.webp 1280w'}
      sizes={sizes}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  );
}
