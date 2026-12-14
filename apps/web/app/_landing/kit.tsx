import { useId } from 'react';
import type { ProgramId } from '../lib/program-brief';
import styles from './showcase.module.css';

export function Kit({ program }: { program: ProgramId }) {
  const id = useId();
  const [main, light, shade, ink] = {
    welcome: ['#6450cf', '#a493ff', '#332475', '#ffffff'],
    event: ['#31323b', '#636572', '#17171d', '#ddff4e'],
    'team-gifts': ['#d36844', '#ffb281', '#953722', '#fff6e6'],
  }[program];
  const fill = (key: string) => `url(#${id}${key})`;
  return (
    <svg className={styles.kit} viewBox="0 0 600 460" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}lid`} x2="0.85" y2="1">
          <stop stopColor={light} />
          <stop offset=".54" stopColor={main} />
          <stop offset="1" stopColor={main} />
        </linearGradient>
        <linearGradient id={`${id}side`}>
          <stop stopColor={shade} />
          <stop offset="1" stopColor={main} />
        </linearGradient>
        <linearGradient id={`${id}metal`}>
          <stop stopColor="#888896" />
          <stop offset=".09" stopColor="#c5c5cd" />
          <stop offset=".28" stopColor="white" />
          <stop offset=".52" stopColor="#dadbe0" />
          <stop offset=".83" stopColor="#999aa5" />
          <stop offset="1" stopColor="#e8e9ed" />
        </linearGradient>
        <linearGradient id={`${id}cap`}>
          <stop stopColor="#242433" />
          <stop offset=".24" stopColor="#555563" />
          <stop offset=".76" stopColor="#12121a" />
          <stop offset="1" stopColor="#373742" />
        </linearGradient>
        <linearGradient id={`${id}book`} x2="1" y2=".3">
          <stop stopColor="#dfdee6" />
          <stop offset=".03" stopColor="#fff" />
          <stop offset=".05" stopColor="#ebeaf2" />
          <stop offset=".08" stopColor="#fafaff" />
          <stop offset="1" stopColor="#d3d4df" />
        </linearGradient>
        <radialGradient id={`${id}floor`}>
          <stop stopColor={shade} stopOpacity=".32" />
          <stop offset="1" stopColor={shade} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="309" cy="394" rx="266" ry="49" fill={fill('floor')} />
      {program === 'event' ? (
        <>
          <g className={styles.box}>
            <g transform="translate(185 65) rotate(9 180 150)">
              <path
                d="M124 0Q171 34 220 0L298 23 361 108 301 158 269 117 272 332Q170 346 71 332L74 118 43 158 -21 108 47 23Z"
                fill={fill('lid')}
              />
              <path d="M123 0Q167 67 222 0" stroke={shade} strokeWidth="14" />
              <path d="M75 116 99 63 76 211ZM269 117 243 66 271 211Z" fill={shade} opacity=".4" />
              <path
                d="M75 320 Q165 334 270 320M-8 99 49 143M295 144 349 99"
                stroke={light}
                strokeWidth="3"
              />
              <text x="101" y="161" fontSize="42" fontWeight="900" letterSpacing="-2" fill={ink}>
                QAJET
              </text>
            </g>
          </g>
          <g className={styles.book}>
            <g transform="translate(41 233) rotate(-12 119 87)">
              <path d="M30 123C23 -28 235 -19 227 121L213 145 31 139Z" fill={fill('side')} />
              <path d="M35 123Q115 96 221 130L272 172Q211 197 154 163L36 139Z" fill={ink} />
              <path d="M84 112Q89 18 141 16Q201 25 207 117" fill={fill('lid')} />
              <text x="103" y="88" fontWeight="800" fontSize="28" fill={ink}>
                QAJET
              </text>
            </g>
          </g>
        </>
      ) : (
        <>
          <g className={styles.box}>
            <g transform="translate(265 14) rotate(11 110 180)">
              <path d="M1 46 57 9 Q61 6 68 7L292 34 236 79Z" fill={light} />
              <path d="M236 76 292 34V332Q292 338 287 342L236 382Z" fill={fill('side')} />
              <path d="M1 46 236 76V382L1 352Z" fill={fill('lid')} />
              <path
                d="M236 77V381M3 47 235 77 291 35"
                stroke="#fff"
                strokeOpacity=".4"
                strokeWidth="2"
              />
              <path
                d="M240 80 285 45V334L242 370"
                stroke={shade}
                strokeOpacity=".55"
                strokeWidth="1.5"
              />
              <g transform="matrix(1 .129 0 1 0 46)" fill={ink}>
                <text x="23" y="60" fontWeight="800" fontSize="39" letterSpacing="-2.2">
                  QAJET
                </text>
                <path
                  d="M160 273C80 318 1 214 68 149S239 167 190 247L212 268 188 291 165 268"
                  stroke={ink}
                  strokeWidth="27"
                  opacity=".25"
                />
                <path d="m123 213 47-47m-41 0h41v41" stroke={ink} strokeWidth="12" />
              </g>
              {program === 'team-gifts' && (
                <g stroke="#ffddb7" strokeWidth="22">
                  <path d="M2 201 236 231 291 189M124 62V368" />
                </g>
              )}
            </g>
          </g>
          <g className={styles.book}>
            <g transform="translate(179 180) rotate(-14 96 130) skewY(6)">
              <rect width="172" height="226" rx="13" fill="#282839" />
              <rect x="3" y="-6" width="165" height="227" rx="11" fill="#adacb6" />
              <rect x="4" y="-11" width="163" height="228" rx="10" fill="#fff" />
              <rect y="-15" width="170" height="228" rx="10" fill={fill('book')} />
              <path d="M11 -12V210" stroke="#b8b6bd" strokeOpacity=".6" />
              <path d="M144 -14V211L147 224" stroke={main} strokeWidth="10" />
              <path d="M42 210V243L49 236 56 242V210" fill={main} />
              <text
                x="24"
                y="43"
                fontSize="26"
                fontWeight="800"
                letterSpacing="-1.5"
                fill="#272635"
              >
                QAJET
              </text>
              <text x="24" y="179" fontSize="10" letterSpacing="1.5" fill="#414156">
                {program === 'welcome' ? 'DAY ONE' : 'THANK YOU'}
              </text>
            </g>
          </g>
          <g className={styles.bottle}>
            <g transform="translate(67 91) rotate(-13 60 140)">
              <path
                d="M12 71Q13 60 24 52L32 38H85L94 52Q104 59 105 71V257C105 281 12 281 12 257Z"
                fill={fill('metal')}
              />
              <ellipse cx="58.5" cy="68" rx="46" ry="10" fill="#fff" opacity=".22" />
              <path
                d="M12 68C12 81 105 81 105 68V254C105 273 12 273 12 254Z"
                fill={fill('metal')}
              />
              <path d="M27 16C27 7 90 7 90 16V43C90 53 27 53 27 43Z" fill={fill('cap')} />
              <ellipse cx="58.5" cy="15" rx="31.5" ry="7" fill="#303039" stroke="#686975" />
              <text
                transform="translate(68 227) rotate(-90)"
                fill={shade}
                fontWeight="900"
                fontSize="32"
                letterSpacing="-1.7"
              >
                QAJET
              </text>
            </g>
          </g>
        </>
      )}
    </svg>
  );
}
