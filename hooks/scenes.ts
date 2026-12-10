// 밍구 테마의 그림. 전부 코드로 그린 도형이고 밖에서 가져온 그림·글꼴은 없다.
// 글자가 놓이는 가운데는 비우고, 주인공은 양옆 여백(0~370, 1230~1600)에 둔다.

const W = 1600
const H = 1000

/** 같은 씨앗이면 늘 같은 수가 나온다. */
function seeded(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function snow(seed: number, count: number, size: number, seconds: number, opacity: number) {
  const r = seeded(seed)
  let dots = ''
  for (let i = 0; i < count; i++) {
    const x = Math.round(r() * W)
    const y = Math.round(r() * H)
    const q = (size * (0.6 + r() * 0.8)).toFixed(1)
    dots += `<circle cx="${x}" cy="${y}" r="${q}"/><circle cx="${x}" cy="${y - H}" r="${q}"/>`
  }
  return `<g class="m-fall" style="animation-duration:${seconds}s" fill="#fff" opacity="${opacity}">${dots}</g>`
}

function stars(seed: number, count: number, maxY: number) {
  const r = seeded(seed)
  let out = ''
  for (let i = 0; i < count; i++) {
    const twinkle = i % 6 === 0 ? ` class="m-twinkle" style="animation-delay:-${(r() * 7).toFixed(1)}s"` : ''
    out += `<circle${twinkle} cx="${Math.round(r() * W)}" cy="${Math.round(r() * maxY)}" r="${(0.7 + r() * 1.7).toFixed(1)}" opacity="${(0.35 + r() * 0.6).toFixed(2)}"/>`
  }
  return `<g fill="#fff">${out}</g>`
}

const STYLE = `<style>
.m-fall{animation:m-fall 30s linear infinite}
@keyframes m-fall{from{transform:translate(0,0)}to{transform:translate(0,${H}px)}}
.m-twinkle{animation:m-twinkle 7s ease-in-out infinite}
@keyframes m-twinkle{50%{opacity:.15}}
.m-glow{animation:m-glow 5s ease-in-out infinite}
@keyframes m-glow{50%{opacity:.62}}
.m-steam{animation:m-steam 7s ease-in-out infinite}
@keyframes m-steam{0%{transform:translate(0,16px);opacity:0}40%{opacity:.5}100%{transform:translate(6px,-44px);opacity:0}}
.m-tail{animation:m-tail 6s ease-in-out infinite}
@keyframes m-tail{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(9deg)}}
.m-breathe{animation:m-breathe 5s ease-in-out infinite}
@keyframes m-breathe{50%{transform:scale(1.012,1.028)}}
.m-lid{opacity:0;animation:m-lid 7s linear infinite}
@keyframes m-lid{0%,91%{opacity:0}93%,97%{opacity:1}99%,100%{opacity:0}}
.m-ear{animation:m-ear 9s ease-in-out infinite}
@keyframes m-ear{0%,78%,86%,100%{transform:rotate(0)}81%{transform:rotate(-9deg)}84%{transform:rotate(3deg)}}
.m-flame{animation:m-flame 2.6s ease-in-out infinite}
@keyframes m-flame{0%,100%{transform:scale(1,1)}35%{transform:scale(.93,1.1)}70%{transform:scale(1.05,.94)}}
.m-ember{animation:m-ember 6s linear infinite}
@keyframes m-ember{0%{transform:translate(0,0);opacity:.9}100%{transform:translate(24px,-230px);opacity:0}}
.m-shoot{opacity:0;animation:m-shoot 13s linear infinite}
@keyframes m-shoot{0%,70%{transform:translate(0,0);opacity:0}72%{opacity:1}79%{transform:translate(-330px,190px);opacity:0}100%{transform:translate(-330px,190px);opacity:0}}
.m-swing{animation:m-swing 7s ease-in-out infinite}
@keyframes m-swing{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg)}}
@media (prefers-reduced-motion:reduce){*{animation:none}}
</style>`

const frame = (defs: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${STYLE}<defs>${defs}</defs>${body}</svg>`

const vertical = (id: string, stops: [string, string][]) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`

const halo = (id: string, color: string) =>
  `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".75"/><stop offset=".45" stop-color="${color}" stop-opacity=".22"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`

/** 낮은 집들이 늘어선 동네. 지붕에 눈이 쌓였다. */
function houses(seed: number, base: number, wall: string, roof: string, lit: string) {
  const r = seeded(seed)
  let out = ''
  for (let x = -40; x < W; ) {
    const w = 90 + Math.round(r() * 90)
    const h = 60 + Math.round(r() * 100)
    const top = base - h
    out += `<rect x="${x}" y="${top}" width="${w}" height="${h + 80}" fill="${wall}"/>`
    out += `<path d="M${x - 8} ${top + 4}q${w / 2 + 8} -18 ${w + 16} 0v8h-${w + 16}z" fill="${roof}"/>`
    for (let wx = x + 16; wx < x + w - 24; wx += 34) {
      for (let wy = top + 26; wy < base - 12; wy += 38) {
        if (r() < 0.42) out += `<rect x="${wx}" y="${wy}" width="15" height="18" rx="2" fill="${lit}" opacity="${(0.45 + r() * 0.5).toFixed(2)}"/>`
      }
    }
    x += w + 6
  }
  return out
}

/** 창가 고양이: 눈 오는 밤, 창틀에서 식빵 굽는 치즈냥이. */
export function catWindow() {
  const bulbs = Array.from({ length: 17 }, (_, i) => {
    const x = i * 100
    const y = 46 + (i % 2 === 0 ? 0 : 34)
    const c = ['#ffd27a', '#ffb48a', '#ffe9b0'][i % 3]
    return `<g class="m-glow" style="animation-delay:-${(i * 1.3) % 5}s"><circle cx="${x}" cy="${y + 10}" r="34" fill="url(#k-bulb)"/><circle cx="${x}" cy="${y + 10}" r="6.5" fill="${c}"/></g>`
  }).join('')
  let wire = 'M0 46'
  for (let i = 0; i < 16; i++) wire += `Q${i * 100 + 50} ${i % 2 === 0 ? 76 : 70} ${(i + 1) * 100} ${(i + 1) % 2 === 0 ? 46 : 80}`

  const cat = `<g transform="translate(1412 846)">
  <ellipse cx="-4" cy="4" rx="176" ry="15" fill="#1a0f14" opacity=".45"/>
  <g class="m-tail" style="transform-origin:108px -34px"><path d="M108 -34C176 -34 184 34 158 104" fill="none" stroke="#e79a4f" stroke-width="35" stroke-linecap="round"/><path d="M168 22l-31 -7M171 54l-33 -6" stroke="#c97632" stroke-width="10" stroke-linecap="round"/><path d="M161 94L158 104" stroke="#fff1de" stroke-width="35" stroke-linecap="round"/></g>
  <g class="m-breathe">
    <path d="M-148 0C-166 -82 -120 -160 -18 -164C92 -166 158 -98 148 0Z" fill="#eda358"/>
    <path d="M36 -160C44 -128 42 -112 34 -92M82 -142C90 -114 88 -98 78 -78M120 -108C124 -88 120 -74 112 -60" fill="none" stroke="#cf7d38" stroke-width="12" stroke-linecap="round"/>
    <path d="M-124 0C-134 -54 -108 -86 -62 -86C-16 -86 10 -52 4 0Z" fill="#fff1de"/>
    <ellipse cx="-92" cy="-9" rx="35" ry="16" fill="#fffaf0"/><ellipse cx="-28" cy="-9" rx="35" ry="16" fill="#fffaf0"/>
    <path d="M-100 -15v8M-86 -15v8M-36 -15v8M-22 -15v8" stroke="#dcbf9d" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g>
    <path d="M-142 -182L-146 -268Q-144 -280 -132 -273L-76 -232Z" fill="#eda358"/><path d="M-132 -196L-135 -252L-96 -224Z" fill="#f6b9a4"/>
    <g class="m-ear" style="transform-origin:-10px -214px"><path d="M22 -182L26 -268Q24 -280 12 -273L-44 -232Z" fill="#eda358"/><path d="M12 -196L15 -252L-24 -224Z" fill="#f6b9a4"/></g>
    <path d="M-152 -164C-152 -222 -112 -248 -60 -248C-8 -248 32 -222 32 -164C32 -112 -8 -88 -60 -88C-112 -88 -152 -112 -152 -164Z" fill="#eda358"/>
    <path d="M-60 -246v34M-84 -242l5 27M-36 -242l-5 27M-149 -168l27 5M-146 -144l25 -1M29 -168l-27 5M26 -144l-25 -1" stroke="#cf7d38" stroke-width="9" stroke-linecap="round"/>
    <path d="M-60 -172C-70 -150 -104 -150 -104 -122C-104 -100 -82 -91 -60 -91C-38 -91 -16 -100 -16 -122C-16 -150 -50 -150 -60 -172Z" fill="#fff1de"/>
    <ellipse cx="-100" cy="-170" rx="15" ry="17" fill="#2b1a18"/><ellipse cx="-20" cy="-170" rx="15" ry="17" fill="#2b1a18"/>
    <circle cx="-95" cy="-177" r="5.5" fill="#fff"/><circle cx="-15" cy="-177" r="5.5" fill="#fff"/><circle cx="-104" cy="-163" r="2.6" fill="#fff" opacity=".8"/><circle cx="-24" cy="-163" r="2.6" fill="#fff" opacity=".8"/>
    <g class="m-lid"><ellipse cx="-100" cy="-170" rx="19" ry="20" fill="#eda358"/><ellipse cx="-20" cy="-170" rx="19" ry="20" fill="#eda358"/><path d="M-115 -169q15 11 30 0M-35 -169q15 11 30 0" fill="none" stroke="#2b1a18" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="-122" cy="-138" rx="15" ry="8" fill="#f58f76" opacity=".45"/><ellipse cx="2" cy="-138" rx="15" ry="8" fill="#f58f76" opacity=".45"/>
    <path d="M-69 -147h18q0 7 -9 12q-9 -5 -9 -12z" fill="#e07a74"/>
    <path d="M-60 -135v7q-3 12 -17 9M-60 -128q3 12 17 9" fill="none" stroke="#6b3d33" stroke-width="4" stroke-linecap="round"/>
    <path d="M-112 -126l-50 -6M-112 -117l-48 8M-8 -126l50 -6M-8 -117l48 8" stroke="#fff6e8" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
  </g></g>`

  const mug = `<g transform="translate(268 846)"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path class="m-steam" d="M-18 -110q-14 -20 0 -38t0 -36"/><path class="m-steam" style="animation-delay:-3.4s" d="M14 -110q-14 -20 0 -38t0 -36"/></g><path d="M44 -74q42 0 38 30q-4 26 -42 24" fill="none" stroke="#5d86a8" stroke-width="13"/><path d="M-50 -96h100l-7 82q-2 14 -16 14h-54q-14 0 -16 -14z" fill="#6f9bbf"/><ellipse cx="0" cy="-96" rx="50" ry="11" fill="#86aecd"/><ellipse cx="0" cy="-95" rx="41" ry="7.5" fill="#4a2a20"/><path d="M-47 -62h94l-2 18h-90z" fill="#f3e6cf"/></g>`
  const books = `<g transform="translate(96 846)"><rect x="-84" y="-30" width="190" height="30" rx="5" fill="#b8604d"/><rect x="-66" y="-58" width="160" height="28" rx="5" fill="#e0b25c"/><rect x="-78" y="-84" width="168" height="26" rx="5" fill="#557d73"/><path d="M-60 -15h60M-44 -44h44M-56 -71h52" stroke="#fff6e0" stroke-width="4" opacity=".6"/><path d="M-42 -84l8 -62h68l8 62z" fill="#d88a5a"/><path d="M-46 -158h92v18h-92z" fill="#e69b69"/><g fill="#5f9a6b"><path d="M0 -158C-12 -214 -64 -226 -84 -214C-72 -178 -38 -160 0 -158Z"/><path d="M0 -158C10 -222 60 -242 88 -228C76 -186 40 -162 0 -158Z" fill="#74b07d"/><path d="M0 -158C-26 -220 -12 -276 8 -292C30 -262 26 -204 0 -158Z" fill="#69a574"/></g></g>`

  return frame(
    vertical('k-sky', [['0', '#141c3d'], ['.55', '#27356a'], ['1', '#4a5590']]) + halo('k-bulb', '#ffcf7a') + halo('k-warm', '#ffb765') + vertical('k-sill', [['0', '#8a5a45'], ['1', '#6b4236']]) + vertical('k-wall', [['0', '#3a2531'], ['1', '#2a1a26']]),
    `<rect width="${W}" height="${H}" fill="url(#k-sky)"/>
${stars(11, 60, 420)}
<path d="M0 720Q240 590 520 690T1060 660T1600 700V1000H0Z" fill="#3b4780"/>
${houses(5, 800, '#222b57', '#dfe6fb', '#ffd58a')}
${snow(3, 90, 2.2, 46, 0.55)}${snow(8, 46, 4.2, 28, 0.85)}
<path d="${wire}" fill="none" stroke="#0e1430" stroke-width="3"/>${bulbs}
<ellipse cx="1400" cy="760" rx="430" ry="330" fill="url(#k-warm)" opacity=".34"/>
<rect y="874" width="${W}" height="130" fill="url(#k-wall)"/><rect y="838" width="${W}" height="38" fill="url(#k-sill)"/><rect y="838" width="${W}" height="6" fill="#b27d60"/>
${books}${mug}${cat}`,
  )
}

/** 붕어빵 골목: 눈 쌓인 골목 끝에 불 켜진 붕어빵 수레. */
export function bungeoppang() {
  const stripe = Array.from({ length: 8 }, (_, i) => `<path d="M${i * 45} 0h45v56q-22 26 -45 0z" fill="${i % 2 === 0 ? '#f08a3c' : '#fff0d6'}"/>`).join('')
  const fish = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})"><path d="M-30 0C-26 -20 6 -23 22 -5L40 -17Q36 0 40 17L22 5C6 23 -26 20 -30 0Z" fill="#d88f3e"/><path d="M-30 0C-26 -20 6 -23 22 -5" fill="none" stroke="#f3bd6f" stroke-width="4"/><circle cx="-17" cy="-4" r="2.8" fill="#5b3213"/><path d="M-5 -9q7 9 0 18M6 -8q6 8 0 16" fill="none" stroke="#a5622a" stroke-width="3" stroke-linecap="round"/></g>`
  const cart = `<g transform="translate(1236 560)">
  <ellipse cx="180" cy="150" rx="380" ry="300" fill="url(#b-warm)" class="m-glow"/>
  <rect x="22" y="40" width="10" height="260" fill="#6b4a3a"/><rect x="328" y="40" width="10" height="260" fill="#6b4a3a"/>
  <rect x="32" y="20" width="296" height="160" fill="#8d5f4a"/><rect x="32" y="20" width="296" height="160" fill="#ffd58c" opacity=".34"/>
  <g transform="translate(180 124)"><path d="M-40 54C-44 18 -30 4 0 4C30 4 44 18 40 54Z" fill="#54708f"/><path d="M-24 54V26H24V54Z" fill="#f5ead4"/><circle cy="-22" r="30" fill="#f2c6a2"/><path d="M-33 -26C-34 -62 34 -62 33 -26Q0 -40 -33 -26Z" fill="#4d7a68"/><circle cy="-57" r="9" fill="#f5ead4"/><path d="M-13 -18q4 -5 8 0M5 -18q4 -5 8 0M-8 -6q8 8 16 0" fill="none" stroke="#5a3424" stroke-width="3" stroke-linecap="round"/></g>
  <rect x="0" y="176" width="360" height="18" rx="4" fill="#c58a56"/><path d="M10 194h340v112H10z" fill="#e8743b"/>
  <rect x="66" y="206" width="228" height="78" rx="10" fill="#fff4dd"/><text x="180" y="262" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="50" fill="#8a3f16">붕어빵</text>
  ${fish(62, 164)}${fish(300, 164)}${fish(90, 140)}
  <circle cx="70" cy="326" r="32" fill="#2c2530"/><circle cx="70" cy="326" r="12" fill="#a39aa6"/><circle cx="290" cy="326" r="32" fill="#2c2530"/><circle cx="290" cy="326" r="12" fill="#a39aa6"/>
  <g transform="translate(0 -6)">${stripe}<path d="M-12 4Q60 -34 180 -32T372 4Q360 12 180 8T-12 4Z" fill="#f4f7ff"/></g>
  <g fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"><path class="m-steam" d="M86 120q-14 -20 0 -38t0 -36"/><path class="m-steam" style="animation-delay:-3s" d="M296 130q-14 -20 0 -38t0 -36"/></g>
  <g class="m-swing" style="transform-origin:262px 52px"><path d="M262 50v22" stroke="#4a342b" stroke-width="3"/><circle cx="262" cy="82" r="44" fill="url(#b-bulb)"/><circle cx="262" cy="80" r="9" fill="#fff3c4"/></g></g>`
  const lamp = `<g transform="translate(214 0)"><path d="M-6 392L-210 900H250L34 392Z" fill="url(#b-cone)"/><rect x="-74" y="372" width="11" height="520" fill="#1d2038"/><path d="M-69 380Q-66 340 10 346" fill="none" stroke="#1d2038" stroke-width="10"/><path d="M-18 352h66l-14 34h-38z" fill="#272b48"/><path d="M-22 354Q14 326 52 354Z" fill="#eef2ff"/><ellipse cx="15" cy="390" rx="20" ry="8" fill="#fff0bb"/><circle cx="15" cy="392" r="86" fill="url(#b-bulb)" class="m-glow"/></g>`
  const snowman = `<g transform="translate(296 884)"><ellipse cy="4" rx="86" ry="12" fill="#8c98c8" opacity=".5"/><circle cy="-52" r="60" fill="#f2f5ff"/><circle cy="-134" r="42" fill="#fbfcff"/><path d="M-40 -108Q0 -84 40 -108L38 -92Q0 -70 -38 -92Z" fill="#4d9a88"/><path d="M22 -96l14 46h-20l-8 -40z" fill="#3f8474"/><circle cx="-14" cy="-140" r="4.5" fill="#2a2a3c"/><circle cx="14" cy="-140" r="4.5" fill="#2a2a3c"/><path d="M0 -132l26 7l-26 5z" fill="#f0913c"/><path d="M-56 -74l-44 -34M56 -74l42 -30" stroke="#5a4034" stroke-width="6" stroke-linecap="round"/></g>`
  return frame(
    vertical('b-sky', [['0', '#1a1b3a'], ['.6', '#37386c'], ['1', '#6a5f93']]) + halo('b-warm', '#ffac4d') + halo('b-bulb', '#ffe08a') + `<linearGradient id="b-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe6a0" stop-opacity=".42"/><stop offset="1" stop-color="#ffe6a0" stop-opacity="0"/></linearGradient>` + vertical('b-road', [['0', '#c3cbed'], ['1', '#8f9ac9']]),
    `<rect width="${W}" height="${H}" fill="url(#b-sky)"/>
${houses(21, 720, '#34335f', '#cfd6f2', '#ffcf7d')}${houses(33, 850, '#262649', '#eef2ff', '#ffc66b')}
<path d="M0 866Q400 838 800 858T1600 850V1000H0Z" fill="url(#b-road)"/>
${lamp}${snowman}${cart}
${snow(5, 80, 2.4, 44, 0.6)}${snow(14, 44, 4.6, 26, 0.9)}`,
  )
}

/** 별밤 캠핑: 텐트 불빛과 모닥불, 가끔 떨어지는 별. */
export function camp() {
  const pine = (x: number, y: number, s: number, c: string) =>
    `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><rect x="-7" y="-20" width="14" height="30"/><path d="M0 -250L46 -160H26L66 -90H38L84 -14H-84L-38 -90H-66L-26 -160H-46Z"/></g>`
  const r = seeded(9)
  const trees = (base: number, s: number, c: string, step: number) => {
    let out = ''
    for (let x = -20; x < W + 40; x += step * (0.7 + r() * 0.6)) out += pine(Math.round(x), base + Math.round(r() * 14), Number((s * (0.7 + r() * 0.6)).toFixed(2)), c)
    return out
  }
  const shoot = (x: number, y: number, delay: number) =>
    `<g class="m-shoot" style="animation-delay:-${delay}s"><path d="M${x} ${y}l120 -69" stroke="url(#c-trail)" stroke-width="3.5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3.4" fill="#fff"/></g>`
  const tent = `<g transform="translate(1400 884)"><ellipse cy="-60" rx="370" ry="230" fill="url(#c-warm)" class="m-glow"/><path d="M-190 0L-14 -216Q0 -230 14 -216L190 0Z" fill="#e9964a"/><path d="M0 -226L190 0H96Z" fill="#c9733a"/><path d="M-86 0L0 -196L86 0Z" fill="#ffe1a1"/><path d="M0 -196L86 0H52Z" fill="#f2bd6e"/><path d="M0 -196L-86 0H-60Z" fill="#f2bd6e"/><path d="M0 -196V0" stroke="#d99a4c" stroke-width="3"/><path d="M-190 0L-232 12M190 0L232 12" stroke="#f3e3c3" stroke-width="3"/><path d="M-190 0H190" stroke="#8a4a26" stroke-width="7" stroke-linecap="round"/></g>`
  const ember = (x: number, d: number) => `<circle class="m-ember" style="animation-delay:-${d}s" cx="${x}" cy="-70" r="3.4" fill="#ffc46b"/>`
  const fire = `<g transform="translate(222 896)"><circle cy="-50" r="270" fill="url(#c-fire)" class="m-glow"/><ellipse cy="10" rx="104" ry="16" fill="#0c1426" opacity=".6"/><g class="m-flame"><path d="M-50 0C-74 -56 -26 -74 -30 -130C8 -112 2 -82 18 -74C26 -90 24 -100 22 -112C58 -80 70 -34 48 0Z" fill="#f4803a"/><path d="M-32 0C-44 -36 -14 -48 -14 -84C12 -66 10 -48 18 -42C26 -50 26 -54 26 -60C42 -40 44 -18 30 0Z" fill="#ffb84d"/><path d="M-16 0C-22 -20 -4 -28 -2 -48C16 -34 22 -14 14 0Z" fill="#fff0b3"/></g><g stroke-linecap="round" stroke-width="19"><path d="M-66 8L60 -10" stroke="#6a4230"/><path d="M-60 -10L66 8" stroke="#825440"/></g>${ember(-16, 0)}${ember(12, 2.1)}${ember(30, 4.2)}</g>`
  const chair = `<g transform="translate(66 896)" fill="none" stroke-linecap="round"><path d="M-40 10L48 -62M42 10L-44 -62" stroke="#b9c2d6" stroke-width="7"/><path d="M-50 -152L-40 -66H50" stroke="#3f8f86" stroke-width="24" stroke-linejoin="round"/><path d="M-30 -100H54" stroke="#b9c2d6" stroke-width="7"/></g>`
  return frame(
    vertical('c-sky', [['0', '#0a1230'], ['.5', '#1b2a5c'], ['.85', '#3f4f86'], ['1', '#5d6a9c']]) + halo('c-warm', '#ffb050') + halo('c-fire', '#ff9040') + `<linearGradient id="c-trail" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="c-milky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb0ff" stop-opacity="0"/><stop offset=".5" stop-color="#b7c2ff" stop-opacity=".2"/><stop offset="1" stop-color="#9fb0ff" stop-opacity="0"/></linearGradient>`,
    `<rect width="${W}" height="${H}" fill="url(#c-sky)"/><rect x="-300" y="200" width="2300" height="240" fill="url(#c-milky)" transform="rotate(-24 800 300)"/>
${stars(4, 260, 720)}${shoot(1520, 120, 0)}${shoot(420, 110, 6.5)}
<path d="M0 760L190 590L330 690L560 520L760 700L980 560L1180 690L1390 540L1600 700V1000H0Z" fill="#2b3a6c"/>
${trees(850, 0.62, '#1c2a54', 62)}${trees(890, 0.9, '#131e40', 110)}
<path d="M0 880Q420 852 820 876T1600 866V1000H0Z" fill="#16233f"/>
${chair}${fire}${tent}`,
  )
}
