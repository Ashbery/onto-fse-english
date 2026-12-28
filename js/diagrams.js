// 20 Crisp Theme-Aware SVG Visual Illustrations & 3 Interactive Clickable Picture Labs (v4.0)
// Governed by visual-explainer ("Figures lead, words label"), svg-creator, and chinese-typography.md.

export function svgIndustryPipeline() {
  return `
    <figure class="diagram-box" aria-label="半導體設備與製程控制四大領域示意圖">
      <svg viewBox="0 0 340 228" width="100%" role="img">
        <defs>
          <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="60" y="6" width="220" height="30" rx="15" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="170" y="25" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">晶圓廠 Fab ／ 先進封裝廠 OSAT</text>
        <line x1="170" y1="36" x2="170" y2="54" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arr-t)"/>

        <rect x="8" y="58" width="154" height="66" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="20" y="77" fill="var(--accent)" font-size="11" font-weight="600">1. Inspection 檢測</text>
        <text x="20" y="95" fill="var(--ink)" font-size="10.2">2D/3D 光學抓微小缺陷</text>
        <text x="20" y="112" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">Onto · KLA · Camtek</text>

        <rect x="178" y="58" width="154" height="66" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="190" y="77" fill="var(--accent)" font-size="11" font-weight="600">2. Metrology 量測</text>
        <text x="190" y="95" fill="var(--ink)" font-size="10.2">非接觸量膜厚與尺寸</text>
        <text x="190" y="112" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">Onto · KLA · Nova</text>

        <rect x="8" y="140" width="154" height="66" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.2"/>
        <text x="20" y="159" fill="var(--warm)" font-size="11" font-weight="600">3. Litho &amp; Process</text>
        <text x="20" y="177" fill="var(--ink)" font-size="10.2">曝光微影、蝕刻與薄膜</text>
        <text x="20" y="194" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">ASML · AMAT · Lam</text>

        <rect x="178" y="140" width="154" height="66" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.2"/>
        <text x="190" y="159" fill="var(--ok)" font-size="11" font-weight="600">4. Yield Analytics</text>
        <text x="190" y="177" fill="var(--ink)" font-size="10.2">AI 缺陷分類＋良率控制</text>
        <text x="190" y="194" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">ADC · OCAP · FDC</text>

        <line x1="162" y1="91" x2="176" y2="91" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
        <line x1="162" y1="173" x2="176" y2="173" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
      </svg>
      <figcaption>半導體設備業通用四塊拼圖：抓瑕疵 ＋ 量尺寸 ＋ 造結構 ＋ 控良率。</figcaption>
    </figure>`;
}

// ==========================================
// 3 INTERACTIVE CLICKABLE PICTURE LABS (Tap any part on the SVG to hear & learn!)
// ==========================================
export function svgPicTools(activeKey = 'torque') {
  const cls = (k) => `pic-spot ${activeKey === k ? 'active' : ''}`;
  return `
    <figure class="diagram-box pic-lab" aria-label="互動工具與安全裝備看圖點字圖">
      <svg viewBox="0 0 340 226" width="100%" role="img">
        <text x="170" y="18" text-anchor="middle" fill="var(--ink-2)" font-size="10.5" font-weight="600">點擊圖上任一工具或裝備，立刻聽發音看說明</text>

        <!-- 1. Torque Screwdriver -->
        <g class="${cls('torque')}" data-pic-spot="torque" role="button" tabindex="0">
          <rect x="10" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="44" y="42" width="32" height="12" rx="4" fill="var(--accent)"/>
          <line x1="60" y1="54" x2="60" y2="78" stroke="var(--ink)" stroke-width="3" stroke-linecap="round"/>
          <rect x="53" y="48" width="14" height="6" rx="2" fill="var(--warm)"/>
          <text x="60" y="96" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">Torque Driver</text>
          <text x="60" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">扭力起子</text>
        </g>

        <!-- 2. Allen Key -->
        <g class="${cls('allen')}" data-pic-spot="allen" role="button" tabindex="0">
          <rect x="120" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <path d="M150 48 H184 V78" fill="none" stroke="var(--accent)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="170" y="96" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">Allen Key</text>
          <text x="170" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">內六角扳手</text>
        </g>

        <!-- 3. DVM Multimeter -->
        <g class="${cls('dvm')}" data-pic-spot="dvm" role="button" tabindex="0">
          <rect x="230" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="262" y="38" width="36" height="44" rx="5" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.6"/>
          <rect x="267" y="43" width="26" height="14" rx="2" fill="var(--surface)" stroke="var(--border)"/>
          <text x="280" y="53" text-anchor="middle" fill="var(--ink)" font-size="7.5" font-family="var(--font-mono)">24.0V</text>
          <circle cx="280" cy="68" r="6" fill="none" stroke="var(--warm)" stroke-width="1.6"/>
          <line x1="280" y1="68" x2="284" y2="64" stroke="var(--warm)" stroke-width="1.5"/>
          <text x="280" y="96" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">DVM Meter</text>
          <text x="280" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">數位三用電表</text>
        </g>

        <!-- 4. LOTO Padlock -->
        <g class="${cls('loto')}" data-pic-spot="loto" role="button" tabindex="0">
          <rect x="10" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <path d="M51 153 V146 A9 9 0 0 1 69 146 V153" fill="none" stroke="var(--danger)" stroke-width="2.5"/>
          <rect x="46" y="153" width="28" height="22" rx="4" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.8"/>
          <circle cx="60" cy="164" r="2.6" fill="var(--danger)"/>
          <text x="60" y="192" text-anchor="middle" fill="var(--danger)" font-size="10" font-weight="600">LOTO Lock</text>
          <text x="60" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">斷電上鎖掛牌</text>
        </g>

        <!-- 5. ESD Wrist Strap -->
        <g class="${cls('esd')}" data-pic-spot="esd" role="button" tabindex="0">
          <rect x="120" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <ellipse cx="164" cy="158" rx="16" ry="11" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2.2"/>
          <path d="M180 158 C188 158 186 168 194 168" fill="none" stroke="var(--warm)" stroke-width="2" stroke-dasharray="2 2"/>
          <text x="170" y="192" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">ESD Strap</text>
          <text x="170" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">防靜電手環</text>
        </g>

        <!-- 6. Wrench -->
        <g class="${cls('wrench')}" data-pic-spot="wrench" role="button" tabindex="0">
          <rect x="230" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <line x1="258" y1="170" x2="294" y2="146" stroke="var(--ink-2)" stroke-width="5" stroke-linecap="round"/>
          <circle cx="296" cy="144" r="8" fill="none" stroke="var(--accent)" stroke-width="3"/>
          <text x="280" y="192" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">Wrench</text>
          <text x="280" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">開口扳手</text>
        </g>
      </svg>
    </figure>`;
}

export function svgPicMachine(activeKey = 'wafer') {
  const cls = (k) => `pic-spot ${activeKey === k ? 'active' : ''}`;
  return `
    <figure class="diagram-box pic-lab" aria-label="互動半導體機台解剖看圖點字圖">
      <svg viewBox="0 0 340 226" width="100%" role="img">
        <text x="170" y="18" text-anchor="middle" fill="var(--ink-2)" font-size="10.5" font-weight="600">點擊機台內部模組，立刻聽發音學專業術語</text>

        <!-- Frame outline -->
        <rect x="10" y="28" width="320" height="190" rx="14" fill="var(--bg)" stroke="var(--border)" stroke-dasharray="4 3"/>

        <!-- 1. Camera / Lens -->
        <g class="${cls('lens')}" data-pic-spot="lens" role="button" tabindex="0">
          <rect x="22" y="38" width="94" height="54" rx="10" class="spot-bg"/>
          <circle cx="44" cy="65" r="11" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="2"/>
          <circle cx="44" cy="65" r="4" fill="var(--accent)"/>
          <text x="62" y="61" fill="var(--ink)" font-size="9.5" font-weight="600">Lens</text>
          <text x="62" y="75" fill="var(--ink-2)" font-size="8.5">光學鏡頭</text>
        </g>

        <!-- 2. Optical Prism -->
        <g class="${cls('prism')}" data-pic-spot="prism" role="button" tabindex="0">
          <rect x="124" y="38" width="94" height="54" rx="10" class="spot-bg"/>
          <polygon points="146,51 134,76 158,76" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.8"/>
          <text x="164" y="61" fill="var(--ink)" font-size="9.5" font-weight="600">Prism</text>
          <text x="164" y="75" fill="var(--ink-2)" font-size="8.5">3D 稜鏡</text>
        </g>

        <!-- 3. Illumination -->
        <g class="${cls('light')}" data-pic-spot="light" role="button" tabindex="0">
          <rect x="226" y="38" width="94" height="54" rx="10" class="spot-bg"/>
          <circle cx="248" cy="65" r="8" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.8"/>
          <line x1="248" y1="53" x2="248" y2="49" stroke="var(--warm)" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="248" y1="77" x2="248" y2="81" stroke="var(--warm)" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="236" y1="65" x2="232" y2="65" stroke="var(--warm)" stroke-width="1.5" stroke-linecap="round"/>
          <line x1="260" y1="65" x2="264" y2="65" stroke="var(--warm)" stroke-width="1.5" stroke-linecap="round"/>
          <text x="269" y="61" fill="var(--ink)" font-size="9.2" font-weight="600">Lighting</text>
          <text x="269" y="75" fill="var(--ink-2)" font-size="8.5">光學照明</text>
        </g>

        <!-- 4. Wafer & Chuck -->
        <g class="${cls('wafer')}" data-pic-spot="wafer" role="button" tabindex="0">
          <rect x="22" y="102" width="144" height="48" rx="10" class="spot-bg"/>
          <ellipse cx="58" cy="126" rx="22" ry="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
          <text x="90" y="122" fill="var(--ink)" font-size="10" font-weight="600">Wafer / Chuck</text>
          <text x="90" y="136" fill="var(--ink-2)" font-size="8.5">晶圓與真空吸盤</text>
        </g>

        <!-- 5. Sensor -->
        <g class="${cls('sensor')}" data-pic-spot="sensor" role="button" tabindex="0">
          <rect x="176" y="102" width="144" height="48" rx="10" class="spot-bg"/>
          <rect x="190" y="116" width="22" height="18" rx="4" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6"/>
          <circle cx="201" cy="125" r="3" fill="var(--ok)"/>
          <text x="220" y="122" fill="var(--ink)" font-size="10" font-weight="600">Sensor</text>
          <text x="220" y="136" fill="var(--ink-2)" font-size="8.5">到位感測器（眼）</text>
        </g>

        <!-- 6. Solenoid Valve & Actuator -->
        <g class="${cls('valve')}" data-pic-spot="valve" role="button" tabindex="0">
          <rect x="22" y="160" width="144" height="48" rx="10" class="spot-bg"/>
          <rect x="34" y="174" width="24" height="18" rx="3" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.6"/>
          <line x1="58" y1="183" x2="72" y2="183" stroke="var(--warm)" stroke-width="2"/>
          <text x="78" y="180" fill="var(--ink)" font-size="9.5" font-weight="600">Solenoid Valve</text>
          <text x="78" y="194" fill="var(--ink-2)" font-size="8.5">氣動電磁閥</text>
        </g>

        <!-- 7. PLC Controller -->
        <g class="${cls('plc')}" data-pic-spot="plc" role="button" tabindex="0">
          <rect x="176" y="160" width="144" height="48" rx="10" class="spot-bg"/>
          <rect x="190" y="173" width="24" height="20" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
          <line x1="195" y1="179" x2="209" y2="179" stroke="var(--accent)" stroke-width="1.5"/>
          <line x1="195" y1="186" x2="205" y2="186" stroke="var(--accent)" stroke-width="1.5"/>
          <text x="222" y="180" fill="var(--ink)" font-size="9.5" font-weight="600">PLC &amp; Board</text>
          <text x="222" y="194" fill="var(--ink-2)" font-size="8.5">電控大腦板卡</text>
        </g>
      </svg>
    </figure>`;
}

export function svgPicOffice(activeKey = 'mute') {
  const cls = (k) => `pic-spot ${activeKey === k ? 'active' : ''}`;
  return `
    <figure class="diagram-box pic-lab" aria-label="互動外商辦公室與視訊會議看圖點字圖">
      <svg viewBox="0 0 340 226" width="100%" role="img">
        <text x="170" y="18" text-anchor="middle" fill="var(--ink-2)" font-size="10.5" font-weight="600">點擊辦公室與會議場景，練熟外商天天說的英文</text>

        <g class="${cls('mute')}" data-pic-spot="mute" role="button" tabindex="0">
          <rect x="10" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="52" y="42" width="16" height="24" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.8"/>
          <path d="M46 58 A14 14 0 0 0 74 58" fill="none" stroke="var(--accent)" stroke-width="1.8"/>
          <line x1="60" y1="72" x2="60" y2="79" stroke="var(--accent)" stroke-width="1.8"/>
          <text x="60" y="96" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Mute / Unmute</text>
          <text x="60" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">開關麥克風</text>
        </g>

        <g class="${cls('screen')}" data-pic-spot="screen" role="button" tabindex="0">
          <rect x="120" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="148" y="43" width="44" height="30" rx="4" fill="var(--surface-tint)" stroke="var(--accent)" stroke-width="1.8"/>
          <line x1="158" y1="79" x2="182" y2="79" stroke="var(--accent)" stroke-width="2"/>
          <text x="170" y="96" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Screen Share</text>
          <text x="170" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">分享螢幕畫面</text>
        </g>

        <g class="${cls('attach')}" data-pic-spot="attach" role="button" tabindex="0">
          <rect x="230" y="30" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="258" y="45" width="44" height="28" rx="4" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.8"/>
          <polyline points="260,47 280,61 300,47" fill="none" stroke="var(--warm)" stroke-width="1.6"/>
          <text x="280" y="96" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Attachment</text>
          <text x="280" y="109" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">郵件報告附檔</text>
        </g>

        <g class="${cls('agenda')}" data-pic-spot="agenda" role="button" tabindex="0">
          <rect x="10" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="44" y="139" width="32" height="36" rx="4" fill="var(--surface-tint)" stroke="var(--ink-2)" stroke-width="1.5"/>
          <line x1="50" y1="149" x2="70" y2="149" stroke="var(--accent)" stroke-width="1.8"/>
          <line x1="50" y1="157" x2="70" y2="157" stroke="var(--ink-2)" stroke-width="1.5"/>
          <line x1="50" y1="165" x2="64" y2="165" stroke="var(--ink-2)" stroke-width="1.5"/>
          <text x="60" y="192" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Agenda</text>
          <text x="60" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">會議議程清單</text>
        </g>

        <g class="${cls('badge')}" data-pic-spot="badge" role="button" tabindex="0">
          <rect x="120" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="155" y="142" width="30" height="34" rx="4" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.6"/>
          <circle cx="170" cy="154" r="5" fill="var(--ok)"/>
          <line x1="162" y1="166" x2="178" y2="166" stroke="var(--ok)" stroke-width="1.8"/>
          <text x="170" y="192" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Badge</text>
          <text x="170" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">門禁識別證</text>
        </g>

        <g class="${cls('receipt')}" data-pic-spot="receipt" role="button" tabindex="0">
          <rect x="230" y="128" width="100" height="86" rx="12" class="spot-bg"/>
          <rect x="264" y="139" width="32" height="36" rx="3" fill="var(--warm-soft)" stroke="var(--warm)" stroke-width="1.6"/>
          <text x="280" y="160" text-anchor="middle" fill="var(--warm)" font-size="11" font-weight="700" font-family="var(--font-mono)">$</text>
          <text x="280" y="192" text-anchor="middle" fill="var(--ink)" font-size="9.6" font-weight="600">Receipt</text>
          <text x="280" y="205" text-anchor="middle" fill="var(--ink-2)" font-size="8.6">出差報帳收據</text>
        </g>
      </svg>
    </figure>`;
}

// ==========================================
// PHONICS & MEMORY VISUAL DIAGRAMS
// ==========================================
export function svgStressWave() {
  return `
    <figure class="diagram-box" aria-label="英文音節重音節拍波示意圖">
      <svg viewBox="0 0 340 112" width="100%" role="img">
        <rect x="14" y="34" width="66" height="34" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="47" y="55" text-anchor="middle" fill="var(--ink-2)" font-size="12.5" font-family="var(--font-mono)">me</text>
        <text x="47" y="88" text-anchor="middle" fill="var(--ink-2)" font-size="11">輕拍</text>

        <rect x="92" y="14" width="84" height="54" rx="11" fill="var(--accent)" stroke="var(--accent)"/>
        <text x="134" y="46" text-anchor="middle" fill="var(--accent-ink)" font-size="16" font-weight="700" font-family="var(--font-mono)">TRO</text>
        <text x="134" y="88" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="600">重音高又長！</text>

        <rect x="188" y="34" width="64" height="34" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="220" y="55" text-anchor="middle" fill="var(--ink-2)" font-size="12.5" font-family="var(--font-mono)">lo</text>
        <text x="220" y="88" text-anchor="middle" fill="var(--ink-2)" font-size="11">輕拍</text>

        <rect x="262" y="34" width="64" height="34" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="294" y="55" text-anchor="middle" fill="var(--ink-2)" font-size="12.5" font-family="var(--font-mono)">gy</text>
        <text x="294" y="88" text-anchor="middle" fill="var(--ink-2)" font-size="11">輕拍</text>
      </svg>
      <figcaption>英文靠「大寫重音拍」分辨詞意——重音唸響拉長，其他音節輕快帶過就自然像老外！</figcaption>
    </figure>`;
}

export function svgRootLego() {
  return `
    <figure class="diagram-box" aria-label="字根字首積木拆字圖解">
      <svg viewBox="0 0 340 120" width="100%" role="img">
        <rect x="10" y="14" width="90" height="44" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3"/>
        <text x="55" y="34" text-anchor="middle" fill="var(--warm)" font-size="12.5" font-weight="700" font-family="var(--font-mono)">re-</text>
        <text x="55" y="50" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">字首：再一次</text>

        <text x="110" y="42" text-anchor="middle" fill="var(--ink-3)" font-size="16" font-weight="700">+</text>

        <rect x="120" y="14" width="102" height="44" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="171" y="34" text-anchor="middle" fill="var(--accent)" font-size="12.5" font-weight="700" font-family="var(--font-mono)">peat / install</text>
        <text x="171" y="50" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">主幹核心意思</text>

        <text x="232" y="42" text-anchor="middle" fill="var(--ink-3)" font-size="16" font-weight="700">+</text>

        <rect x="242" y="14" width="88" height="44" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="286" y="34" text-anchor="middle" fill="var(--ok)" font-size="12.5" font-weight="700" font-family="var(--font-mono)">-ability</text>
        <text x="286" y="50" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">字尾：…能力</text>

        <rect x="24" y="74" width="292" height="34" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="170" y="95" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="600">repeatability = 再一次 + 重複 + 能力 ＝ 重複性</text>
      </svg>
      <figcaption>長單字其實只是 3 塊小積木拼起來！看懂字首與字尾，記憶負擔直接砍半。</figcaption>
    </figure>`;
}

// ==========================================
// 8 VISUAL GRAMMAR BLUEPRINT SVGS
// ==========================================
export function svgGramSvo() {
  return `
    <figure class="diagram-box" aria-label="黃金三格 SVO 句型圖解">
      <svg viewBox="0 0 340 100" width="100%" role="img">
        <rect x="8" y="14" width="96" height="58" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="56" y="36" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">1. 誰 (S)</text>
        <text x="56" y="56" text-anchor="middle" fill="var(--ink)" font-size="12" font-family="var(--font-mono)">I / We</text>

        <rect x="122" y="14" width="96" height="58" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3"/>
        <text x="170" y="36" text-anchor="middle" fill="var(--warm)" font-size="11" font-weight="700">2. 動作 (V)</text>
        <text x="170" y="56" text-anchor="middle" fill="var(--ink)" font-size="12" font-family="var(--font-mono)">check</text>

        <rect x="236" y="14" width="96" height="58" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="284" y="36" text-anchor="middle" fill="var(--ok)" font-size="11" font-weight="700">3. 對象 (O)</text>
        <text x="284" y="56" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-family="var(--font-mono)">the sensor.</text>

        <text x="113" y="48" text-anchor="middle" fill="var(--ink-3)" font-size="15">→</text>
        <text x="227" y="48" text-anchor="middle" fill="var(--ink-3)" font-size="15">→</text>
        <text x="170" y="92" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">永遠把「動作」放中間，三格湊齊就是滿分短句</text>
      </svg>
    </figure>`;
}

export function svgGramTense() {
  return `
    <figure class="diagram-box" aria-label="三大必用時態時間軸圖解">
      <svg viewBox="0 0 340 106" width="100%" role="img">
        <line x1="20" y1="54" x2="320" y2="54" stroke="var(--border)" stroke-width="2.5"/>
        <circle cx="62" cy="54" r="7" fill="var(--warm)"/>
        <circle cx="170" cy="54" r="7" fill="var(--accent)"/>
        <circle cx="278" cy="54" r="7" fill="var(--ok)"/>

        <text x="62" y="24" text-anchor="middle" fill="var(--warm)" font-size="10.5" font-weight="700">過去（已完成）</text>
        <text x="62" y="40" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-family="var(--font-mono)">V-ed</text>
        <text x="62" y="80" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">replaced / fixed</text>

        <text x="170" y="24" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="700">現在（平常職責）</text>
        <text x="170" y="40" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-family="var(--font-mono)">動詞原形</text>
        <text x="170" y="80" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">support / inspect</text>

        <text x="278" y="24" text-anchor="middle" fill="var(--ok)" font-size="10.5" font-weight="700">未來（下一步）</text>
        <text x="278" y="40" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-family="var(--font-mono)">will + 原形</text>
        <text x="278" y="80" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">will send / update</text>
      </svg>
    </figure>`;
}

export function svgGramSeq() {
  return `
    <figure class="diagram-box" aria-label="順序連接詞四步圖解">
      <svg viewBox="0 0 340 86" width="100%" role="img">
        <rect x="6" y="16" width="74" height="48" rx="9" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
        <text x="43" y="37" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">First,</text>
        <text x="43" y="54" text-anchor="middle" fill="var(--ink-2)" font-size="9">第一步</text>

        <rect x="90" y="16" width="74" height="48" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="127" y="37" text-anchor="middle" fill="var(--ink)" font-size="11" font-weight="700">Next,</text>
        <text x="127" y="54" text-anchor="middle" fill="var(--ink-2)" font-size="9">下一步</text>

        <rect x="174" y="16" width="74" height="48" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)"/>
        <text x="211" y="37" text-anchor="middle" fill="var(--warm)" font-size="11" font-weight="700">Then,</text>
        <text x="211" y="54" text-anchor="middle" fill="var(--ink-2)" font-size="9">接著做</text>

        <rect x="258" y="16" width="76" height="48" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="296" y="37" text-anchor="middle" fill="var(--ok)" font-size="11" font-weight="700">Finally,</text>
        <text x="296" y="54" text-anchor="middle" fill="var(--ink-2)" font-size="9">最後驗收</text>
      </svg>
    </figure>`;
}

export function svgGramIf() {
  return `
    <figure class="diagram-box" aria-label="If 條件在前指令在後圖解">
      <svg viewBox="0 0 340 94" width="100%" role="img">
        <rect x="8" y="16" width="144" height="54" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3"/>
        <text x="80" y="38" text-anchor="middle" fill="var(--warm)" font-size="11" font-weight="700">If + 異常條件 ,</text>
        <text x="80" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">If the alarm repeats,</text>

        <text x="169" y="48" text-anchor="middle" fill="var(--accent)" font-size="16" font-weight="700">→</text>

        <rect x="186" y="16" width="146" height="54" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="259" y="38" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">直接下處置指令</text>
        <text x="259" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">check the log. (不加 so)</text>
      </svg>
    </figure>`;
}

export function svgGramPolite() {
  return `
    <figure class="diagram-box" aria-label="禮貌請求三階梯圖解">
      <svg viewBox="0 0 340 108" width="100%" role="img">
        <rect x="10" y="58" width="98" height="38" rx="8" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="59" y="75" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">Can you...?</text>
        <text x="59" y="89" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">熟同事</text>

        <rect x="120" y="34" width="102" height="62" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.5"/>
        <text x="171" y="56" text-anchor="middle" fill="var(--accent)" font-size="10.2" font-weight="700">Could you please?</text>
        <text x="171" y="74" text-anchor="middle" fill="var(--ink)" font-size="8.8">客戶・主管最穩</text>
        <text x="171" y="88" text-anchor="middle" fill="var(--accent)" font-size="8.5" font-weight="600">推薦首選</text>

        <rect x="232" y="14" width="98" height="82" rx="8" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="281" y="42" text-anchor="middle" fill="var(--ok)" font-size="9.8" font-weight="700">Would you mind</text>
        <text x="281" y="58" text-anchor="middle" fill="var(--ok)" font-size="9.5">+ V-ing?</text>
        <text x="281" y="82" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">極禮貌請求</text>
      </svg>
    </figure>`;
}

export function svgGramCmd() {
  return `
    <figure class="diagram-box" aria-label="安全祈使與禁止句對照圖">
      <svg viewBox="0 0 340 94" width="100%" role="img">
        <rect x="8" y="14" width="156" height="66" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="86" y="34" text-anchor="middle" fill="var(--ok)" font-size="11" font-weight="700">必做：動詞原形開頭</text>
        <text x="86" y="52" text-anchor="middle" fill="var(--ink)" font-size="9.8" font-family="var(--font-mono)">Confirm power-off.</text>
        <text x="86" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">確認斷電</text>

        <rect x="176" y="14" width="156" height="66" rx="10" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.3"/>
        <text x="254" y="34" text-anchor="middle" fill="var(--danger)" font-size="11" font-weight="700">禁令：Do not / Never</text>
        <text x="254" y="52" text-anchor="middle" fill="var(--ink)" font-size="9.8" font-family="var(--font-mono)">Never bypass LOTO.</text>
        <text x="254" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">絕不繞過安全鎖</text>
      </svg>
    </figure>`;
}

export function svgGramPassive() {
  return `
    <figure class="diagram-box" aria-label="SOP 被動語態圖解">
      <svg viewBox="0 0 340 94" width="100%" role="img">
        <rect x="10" y="16" width="96" height="54" rx="10" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="58" y="38" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-weight="700">零件 / 狀態</text>
        <text x="58" y="56" text-anchor="middle" fill="var(--ink-2)" font-size="10" font-family="var(--font-mono)">The cover</text>

        <rect x="118" y="16" width="94" height="54" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
        <text x="165" y="38" text-anchor="middle" fill="var(--accent)" font-size="10.5" font-weight="700">is / must be</text>
        <text x="165" y="56" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">處於 / 必須</text>

        <rect x="224" y="16" width="106" height="54" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="277" y="38" text-anchor="middle" fill="var(--ok)" font-size="10.5" font-weight="700">完成狀態 (-ed)</text>
        <text x="277" y="56" text-anchor="middle" fill="var(--ink-2)" font-size="10" font-family="var(--font-mono)">seated / verified</text>
      </svg>
    </figure>`;
}

export function svgGramRange() {
  return `
    <figure class="diagram-box" aria-label="公差與範圍刻度尺圖解">
      <svg viewBox="0 0 340 96" width="100%" role="img">
        <rect x="18" y="32" width="304" height="18" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <rect x="114" y="32" width="112" height="18" rx="9" fill="var(--ok-soft)" stroke="var(--ok)" stroke-width="1.4"/>
        <text x="64" y="24" text-anchor="middle" fill="var(--warm)" font-size="10" font-weight="700">below 低於</text>
        <text x="170" y="24" text-anchor="middle" fill="var(--ok)" font-size="10.5" font-weight="700">within 公差以內</text>
        <text x="276" y="24" text-anchor="middle" fill="var(--accent)" font-size="10" font-weight="700">over 超過</text>

        <text x="64" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9.2" font-family="var(--font-mono)">&lt; 0.5%</text>
        <text x="170" y="72" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="600" font-family="var(--font-mono)">±0.01 mm</text>
        <text x="276" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9.2" font-family="var(--font-mono)">&gt; 99.7%</text>
      </svg>
    </figure>`;
}

// ==========================================
// ORIGINAL 6 TECHNICAL FLOW DIAGRAMS (Polished)
// ==========================================
export function svgLegoFormula() {
  return `
    <figure class="diagram-box" aria-label="萬用積木句骨公式圖解">
      <svg viewBox="0 0 340 138" width="100%" role="img">
        <rect x="8" y="10" width="104" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="60" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.2" font-weight="700">First, I check</text>
        <rect x="118" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="144" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.2" font-weight="700">[ A ]</text>

        <rect x="178" y="10" width="96" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="226" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.2" font-weight="700">Then, I verify</text>
        <rect x="280" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="306" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.2" font-weight="700">[ B ]</text>

        <line x1="144" y1="48" x2="144" y2="66" stroke="var(--warm)" stroke-width="1.4"/>
        <line x1="306" y1="48" x2="306" y2="66" stroke="var(--warm)" stroke-width="1.4"/>

        <rect x="10" y="68" width="320" height="26" rx="7" fill="var(--surface)" stroke="var(--border)"/>
        <text x="20" y="85" fill="var(--ink-2)" font-size="10.2">排錯：A = <tspan fill="var(--warm)" font-weight="600">safety state</tspan> → B = <tspan fill="var(--warm)" font-weight="600">sensor feedback</tspan></text>

        <rect x="10" y="102" width="320" height="26" rx="7" fill="var(--surface)" stroke="var(--border)"/>
        <text x="20" y="119" fill="var(--ink-2)" font-size="10.2">鎖蓋：A = <tspan fill="var(--warm)" font-weight="600">torque value</tspan> → B = <tspan fill="var(--warm)" font-weight="600">cover is seated</tspan></text>
      </svg>
      <figcaption>青色骨架不動、橘色框換詞——背 1 條句骨就能說 10 個場景。</figcaption>
    </figure>`;
}

export function svgEsdLoto() {
  return `
    <figure class="diagram-box" aria-label="更換電路板安全五步驟示意圖">
      <svg viewBox="0 0 340 120" width="100%" role="img">
        <defs>
          <marker id="arr-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="4" y="12" width="60" height="72" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
        <text x="34" y="32" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-weight="600">1. 核對</text>
        <text x="34" y="50" text-anchor="middle" fill="var(--ink)" font-size="9">料號 PN</text>
        <text x="34" y="66" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">核准 SOP</text>
        <line x1="64" y1="48" x2="71" y2="48" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="72" y="12" width="60" height="72" rx="8" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="102" y="32" text-anchor="middle" fill="var(--danger)" font-size="9.5" font-weight="600">2. 斷電</text>
        <text x="102" y="50" text-anchor="middle" fill="var(--ink)" font-size="9">LOTO 鎖</text>
        <text x="102" y="66" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">確認無電</text>
        <line x1="132" y1="48" x2="139" y2="48" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="140" y="12" width="60" height="72" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)"/>
        <text x="170" y="32" text-anchor="middle" fill="var(--warm)" font-size="9.5" font-weight="600">3. 防靜電</text>
        <text x="170" y="50" text-anchor="middle" fill="var(--ink)" font-size="9">ESD 手環</text>
        <text x="170" y="66" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">接地墊</text>
        <line x1="200" y1="48" x2="207" y2="48" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="208" y="12" width="60" height="72" rx="8" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="238" y="32" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="600">4. 標記</text>
        <text x="238" y="50" text-anchor="middle" fill="var(--ink)" font-size="9">拍照貼標</text>
        <text x="238" y="66" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">再拆裝</text>
        <line x1="268" y1="48" x2="275" y2="48" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="276" y="12" width="60" height="72" rx="8" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="306" y="32" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="600">5. 驗證</text>
        <text x="306" y="50" text-anchor="middle" fill="var(--ink)" font-size="9">送電自檢</text>
        <text x="306" y="66" text-anchor="middle" fill="var(--ok)" font-size="8.5">功能測試</text>

        <text x="170" y="106" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">外商安全紅線：絕不為了省時間跳過 LOTO 或 ESD</text>
      </svg>
    </figure>`;
}

export function svgSensorActuator() {
  return `
    <figure class="diagram-box" aria-label="Sensor 與 Actuator 故障隔離決策圖">
      <svg viewBox="0 0 340 162" width="100%" role="img">
        <rect x="52" y="8" width="236" height="30" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
        <text x="170" y="27" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="600">PLC 已送出動作指令 (Command Sent)</text>

        <line x1="115" y1="38" x2="88" y2="60" stroke="var(--ink-2)" stroke-width="1.2"/>
        <line x1="225" y1="38" x2="252" y2="60" stroke="var(--ink-2)" stroke-width="1.2"/>

        <rect x="10" y="60" width="152" height="40" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="86" y="78" text-anchor="middle" fill="var(--danger)" font-size="10.2" font-weight="600">機構沒動 No Movement</text>
        <text x="86" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9">→ 查 Actuator 驅動端</text>

        <rect x="178" y="60" width="152" height="40" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)"/>
        <text x="254" y="78" text-anchor="middle" fill="var(--warm)" font-size="10.2" font-weight="600">有動卻報警 Moved + Fault</text>
        <text x="254" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9">→ 查 Sensor 回饋端</text>

        <rect x="10" y="112" width="152" height="42" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <text x="86" y="129" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="600">電源 / 氣源 / 電磁閥</text>
        <text x="86" y="145" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">Power · Air · Solenoid</text>

        <rect x="178" y="112" width="152" height="42" rx="8" fill="var(--surface)" stroke="var(--border)"/>
        <text x="254" y="129" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="600">位置 / 訊號 / 配線 / 時序</text>
        <text x="254" y="145" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">Position · Wiring · Timing</text>
      </svg>
      <figcaption>分開確認指令、實體動作與感測回饋，故障範圍一刀切半。</figcaption>
    </figure>`;
}

export function svgYieldTrap() {
  return `
    <figure class="diagram-box" aria-label="良率不等於誤判率視覺拆解圖">
      <svg viewBox="0 0 340 160" width="100%" role="img">
        <rect x="20" y="8" width="300" height="28" rx="8" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="170" y="26" text-anchor="middle" fill="var(--ink)" font-size="11.2" font-weight="600">100% 進檢測機台的產品</text>

        <line x1="115" y1="36" x2="88" y2="56" stroke="var(--ink-2)" stroke-width="1.2"/>
        <line x1="225" y1="36" x2="250" y2="56" stroke="var(--ink-2)" stroke-width="1.2"/>

        <rect x="14" y="56" width="148" height="44" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="88" y="75" text-anchor="middle" fill="var(--ok)" font-size="11" font-weight="600">99.75% 判定通過</text>
        <text x="88" y="91" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">可能藏「漏檢」Escape</text>

        <rect x="178" y="56" width="148" height="44" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="252" y="75" text-anchor="middle" fill="var(--danger)" font-size="11" font-weight="600">0.25% 判定不通過</text>
        <text x="252" y="91" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">真壞掉 ＋ 誤殺混一起</text>

        <line x1="220" y1="100" x2="195" y2="118" stroke="var(--danger)" stroke-width="1.2"/>
        <line x1="284" y1="100" x2="295" y2="118" stroke="var(--danger)" stroke-width="1.2"/>

        <rect x="142" y="118" width="94" height="32" rx="7" fill="var(--surface)" stroke="var(--border)"/>
        <text x="189" y="138" text-anchor="middle" fill="var(--ink)" font-size="10.2" font-weight="600">真不良品</text>

        <rect x="244" y="118" width="88" height="32" rx="7" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-dasharray="4 2"/>
        <text x="288" y="138" text-anchor="middle" fill="var(--warm)" font-size="10.2" font-weight="600">過殺誤判</text>

        <rect x="14" y="118" width="118" height="32" rx="7" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="73" y="138" text-anchor="middle" fill="var(--danger)" font-size="10.2" font-weight="600">兩者不可直接換算</text>
      </svg>
      <figcaption>數據鐵律：Not necessarily. Yield and misjudgment rate are different metrics.</figcaption>
    </figure>`;
}

export function svgOpticalFlow() {
  return `
    <figure class="diagram-box" aria-label="3D光學檢測問題隔離四步驟圖">
      <svg viewBox="0 0 340 116" width="100%" role="img">
        <defs>
          <marker id="arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="4" y="14" width="74" height="70" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="41" y="35" text-anchor="middle" fill="var(--danger)" font-size="10" font-weight="600">1. 現象</text>
        <text x="41" y="53" text-anchor="middle" fill="var(--ink)" font-size="9.5">3D 不穩</text>
        <text x="41" y="69" text-anchor="middle" fill="var(--ink-2)" font-size="9">良率 ~95%</text>
        <line x1="78" y1="49" x2="88" y2="49" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="90" y="14" width="74" height="70" rx="9" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="127" y="35" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="600">2. 排軟體</text>
        <text x="127" y="53" text-anchor="middle" fill="var(--ink)" font-size="9.5">調參無效</text>
        <text x="127" y="69" text-anchor="middle" fill="var(--ink-2)" font-size="9">不盲目調</text>
        <line x1="164" y1="49" x2="174" y2="49" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="176" y="14" width="74" height="70" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)"/>
        <text x="213" y="35" text-anchor="middle" fill="var(--warm)" font-size="10" font-weight="600">3. 抓根因</text>
        <text x="213" y="53" text-anchor="middle" fill="var(--ink)" font-size="9.5">看即時圖</text>
        <text x="213" y="69" text-anchor="middle" fill="var(--ink-2)" font-size="9">對比不足</text>
        <line x1="250" y1="49" x2="260" y2="49" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="262" y="14" width="74" height="70" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)"/>
        <text x="299" y="35" text-anchor="middle" fill="var(--ok)" font-size="10" font-weight="600">4. 驗收</text>
        <text x="299" y="53" text-anchor="middle" fill="var(--ink)" font-size="9.5">改光學件</text>
        <text x="299" y="69" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="700">&gt;99.7%</text>

        <text x="170" y="104" text-anchor="middle" fill="var(--ink-2)" font-size="9.2">按這四格順序說案例，面試立刻條理分明</text>
      </svg>
    </figure>`;
}

export function svgSopBlueprint() {
  return `
    <figure class="diagram-box" aria-label="英文 SOP 四框速讀定位圖">
      <svg viewBox="0 0 340 164" width="100%" role="img">
        <rect x="14" y="6" width="312" height="150" rx="12" fill="var(--surface)" stroke="var(--border)"/>
        <text x="28" y="25" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">ENGLISH PROCEDURE — 4-BOX SCAN</text>

        <rect x="26" y="34" width="288" height="24" rx="6" fill="var(--accent-soft)" stroke="var(--accent-border)"/>
        <text x="36" y="50" fill="var(--accent)" font-size="10.2" font-weight="600">① Purpose 做什麼</text>
        <text x="158" y="50" fill="var(--ink-2)" font-size="9.2">掃標題與第一句動詞</text>

        <rect x="26" y="64" width="288" height="24" rx="6" fill="var(--warm-soft)" stroke="var(--warm-border)"/>
        <text x="36" y="80" fill="var(--warm)" font-size="10.2" font-weight="600">② Safety 安全</text>
        <text x="158" y="80" fill="var(--ink-2)" font-size="9.2">找 LOTO / ESD / safe</text>

        <rect x="26" y="94" width="288" height="24" rx="6" fill="var(--surface-tint)" stroke="var(--border)"/>
        <text x="36" y="110" fill="var(--ink)" font-size="10.2" font-weight="600">③ Spec 規格</text>
        <text x="158" y="110" fill="var(--ink-2)" font-size="9.2">抓數字單位（0.8 N·m）</text>

        <rect x="26" y="124" width="288" height="24" rx="6" fill="var(--danger-soft)" stroke="var(--danger-border)"/>
        <text x="36" y="140" fill="var(--danger)" font-size="10.2" font-weight="600">④ Stop 停手紅線</text>
        <text x="158" y="140" fill="var(--ink-2)" font-size="9.2">找 Stop if / Do not</text>
      </svg>
      <figcaption>不用逐字翻譯，直接掃這 4 框 30 秒就能口頭摘要。</figcaption>
    </figure>`;
}
