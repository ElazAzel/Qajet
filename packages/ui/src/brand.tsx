/** QAJET · Срез, вариант 01. Контуры общие для надписи и иконок. */
export const BRAND_VIOLET = '#5338D5';
export const Q_PATH =
  'M107 82C112 73 114 64 114 53C114 21 90 -2 57 -2C24 -2 0 21 0 53C0 85 24 108 57 108C66 108 74 106 81 103L62 79C60 80 58 80 56 80C41 80 31 69 31 53C31 37 42 26 57 26C72 26 83 37 83 53C83 55 83 56 82 58ZM49 54H84L131 111H95Z';

export function Wordmark({ width = 128, inverse = false }: { width?: number; inverse?: boolean }) {
  return (
    <svg
      role="img"
      aria-label="QAJET"
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={Math.round((width * 118) / 541)}
      viewBox="-2 -4 541 118"
      fill={inverse ? '#fff' : BRAND_VIOLET}
    >
      <title>QAJET</title>
      <path d={Q_PATH} />
      <path
        transform="translate(135 0)"
        fillRule="evenodd"
        d="M0 106L41 0H78L119 106H86L80 88H39L33 106ZM47 64H72L59 28Z"
      />
      <path
        transform="translate(250 0)"
        d="M0 63H29V67C29 77 33 82 42 82Q55 82 55 66V0H86V65C86 93 70 108 42 108C14 108 0 92 0 67Z"
      />
      <path transform="translate(346 0)" d="M0 0H85V25H31V41H81V64H31V81H86V106H0Z" />
      <path transform="translate(438 0)" d="M0 0H98V27H65V106H33V27H0Z" />
    </svg>
  );
}

// При круговой обрезке maskable-иконки хвост Q должен остаться внутри безопасной зоны.
export function brandMark({
  box,
  safeZone,
  foreground = false,
}: {
  box: number;
  safeZone: boolean;
  foreground?: boolean;
}) {
  return (
    <svg
      width={box}
      height={box}
      viewBox={safeZone ? '-50 -60 230 230' : '-21 -31 172 172'}
      role="img"
      aria-label="QAJET"
    >
      {!foreground && <rect x="-50" y="-60" width="230" height="230" fill={BRAND_VIOLET} />}
      <path d={Q_PATH} fill="#fff" />
    </svg>
  );
}
