// Crisp Tufte-style geometric SVG concept diagrams (inspired by study-guide/docs/notes.png)
// Theme-aware via CSS variables; zero bitmap bloat; legible at 375px iPhone width.

export function svgOntoPipeline() {
  return `
    <figure class="diagram-box" aria-label="Onto Innovation 半導體製程四大站點示意圖">
      <svg viewBox="0 0 340 228" width="100%" role="img">
        <defs>
          <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <!-- Wafer input pill -->
        <rect x="85" y="6" width="170" height="30" rx="15" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="170" y="25" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">晶圓 / 先進封裝進入產線</text>

        <line x1="170" y1="36" x2="170" y2="54" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arr-t)"/>

        <!-- 2x2 clean process matrix -->
        <!-- 1 Inspection -->
        <rect x="10" y="58" width="152" height="66" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="22" y="77" fill="var(--accent)" font-size="11" font-weight="700">1. Inspection 檢測</text>
        <text x="22" y="95" fill="var(--ink)" font-size="10.5">拍高精度照片抓缺陷</text>
        <text x="22" y="112" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">Dragonfly · Firefly</text>

        <!-- 2 Metrology -->
        <rect x="178" y="58" width="152" height="66" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="190" y="77" fill="var(--accent)" font-size="11" font-weight="700">2. Metrology 量測</text>
        <text x="190" y="95" fill="var(--ink)" font-size="10.5">非接觸量膜厚與 3D</text>
        <text x="190" y="112" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">Atlas · Iris · Echo</text>

        <!-- 3 Lithography -->
        <rect x="10" y="138" width="152" height="66" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3"/>
        <text x="22" y="157" fill="var(--warm)" font-size="11" font-weight="700">3. Lithography 微影</text>
        <text x="22" y="175" fill="var(--ink)" font-size="10.5">精準曝光印電路圖案</text>
        <text x="22" y="192" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">JetStep Stepper</text>

        <!-- 4 Process Control -->
        <rect x="178" y="138" width="152" height="66" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="190" y="157" fill="var(--ok)" font-size="11" font-weight="700">4. Process Control</text>
        <text x="190" y="175" fill="var(--ink)" font-size="10.5">AI 缺陷分類＋顧良率</text>
        <text x="190" y="192" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">Discover · TrueADC</text>

        <!-- Connectors -->
        <line x1="162" y1="91" x2="176" y2="91" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
        <line x1="162" y1="171" x2="176" y2="171" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
      </svg>
      <figcaption>一句話記法：<strong>抓瑕疵 (Inspection)</strong> ＋ <strong>量尺寸 (Metrology)</strong> ＋ <strong>印線路 (Lithography)</strong> ＋ <strong>控良率 (Discover)</strong>。</figcaption>
    </figure>`;
}

export function svgLegoFormula() {
  return `
    <figure class="diagram-box" aria-label="萬用積木句骨公式圖解">
      <svg viewBox="0 0 340 140" width="100%" role="img">
        <!-- Fixed Frame -->
        <rect x="8" y="10" width="104" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="60" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">First, I check</text>
        <rect x="118" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="144" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.5" font-weight="700">[ A ]</text>

        <rect x="178" y="10" width="96" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="226" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Then, I verify</text>
        <rect x="280" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="306" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.5" font-weight="700">[ B ]</text>

        <!-- Downward mapping arrows -->
        <line x1="144" y1="48" x2="144" y2="66" stroke="var(--warm)" stroke-width="1.4"/>
        <line x1="306" y1="48" x2="306" y2="66" stroke="var(--warm)" stroke-width="1.4"/>

        <!-- Row 1 swap -->
        <rect x="10" y="68" width="320" height="28" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>
        <text x="20" y="86" fill="var(--ink-2)" font-size="10.5">排錯時：A = <tspan fill="var(--warm)" font-weight="700">safety state</tspan> → B = <tspan fill="var(--warm)" font-weight="700">sensor feedback</tspan></text>

        <!-- Row 2 swap -->
        <rect x="10" y="104" width="320" height="28" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>
        <text x="20" y="122" fill="var(--ink-2)" font-size="10.5">鎖蓋時：A = <tspan fill="var(--warm)" font-weight="700">torque value</tspan> → B = <tspan fill="var(--warm)" font-weight="700">cover is seated</tspan></text>
      </svg>
      <figcaption>藍色固定不變、橘色虛線框隨現場替換——背 1 條句骨就能融會貫通 10 個場景。</figcaption>
    </figure>`;
}

export function svgYieldTrap() {
  return `
    <figure class="diagram-box" aria-label="Q11 良率不等於誤判率視覺拆解圖">
      <svg viewBox="0 0 340 162" width="100%" role="img">
        <!-- Top total bar -->
        <rect x="20" y="8" width="300" height="28" rx="8" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="170" y="26" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700">100% 進檢測機台的產品</text>

        <!-- Branch lines -->
        <line x1="115" y1="36" x2="88" y2="58" stroke="var(--ink-2)" stroke-width="1.2"/>
        <line x1="225" y1="36" x2="250" y2="58" stroke="var(--ink-2)" stroke-width="1.2"/>

        <!-- Left: 99.75% -->
        <rect x="14" y="58" width="148" height="44" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="88" y="77" text-anchor="middle" fill="var(--ok)" font-size="11.5" font-weight="700">99.75% 判定通過</text>
        <text x="88" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">（可能還藏「漏檢」Escape）</text>

        <!-- Right: 0.25% -->
        <rect x="178" y="58" width="148" height="44" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.3"/>
        <text x="252" y="77" text-anchor="middle" fill="var(--danger)" font-size="11.5" font-weight="700">0.25% 判定不通過</text>
        <text x="252" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">真壞掉 ＋ 誤殺 混在一起！</text>

        <!-- Split under 0.25% -->
        <line x1="220" y1="102" x2="195" y2="120" stroke="var(--danger)" stroke-width="1.2"/>
        <line x1="284" y1="102" x2="295" y2="120" stroke="var(--danger)" stroke-width="1.2"/>

        <rect x="142" y="120" width="94" height="32" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="189" y="140" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-weight="600">真不良品</text>

        <rect x="244" y="120" width="88" height="32" rx="7" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.1" stroke-dasharray="4 2"/>
        <text x="288" y="140" text-anchor="middle" fill="var(--warm)" font-size="10.5" font-weight="700">過殺誤判</text>

        <!-- Bottom note on left -->
        <rect x="14" y="120" width="118" height="32" rx="7" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.1"/>
        <text x="73" y="140" text-anchor="middle" fill="var(--danger)" font-size="10.5" font-weight="700">所以兩者不能直接換算</text>
      </svg>
      <figcaption>記住這張圖就不會踩 Q11 陷阱：<strong>Not necessarily. Yield and misjudgment are different metrics.</strong></figcaption>
    </figure>`;
}

export function svgOpticalFlow() {
  return `
    <figure class="diagram-box" aria-label="Q07 3D光學檢測問題隔離四步驟圖">
      <svg viewBox="0 0 340 120" width="100%" role="img">
        <defs>
          <marker id="arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="4" y="16" width="74" height="72" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.2"/>
        <text x="41" y="38" text-anchor="middle" fill="var(--danger)" font-size="10" font-weight="700">1. 現象</text>
        <text x="41" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">3D 厚度不穩</text>
        <text x="41" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">良率 ~95%</text>

        <line x1="78" y1="52" x2="88" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="90" y="16" width="74" height="72" rx="9" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="127" y="38" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700">2. 排除軟體</text>
        <text x="127" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">調參數無效</text>
        <text x="127" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">不盲目硬調</text>

        <line x1="164" y1="52" x2="174" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="176" y="16" width="74" height="72" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.2"/>
        <text x="213" y="38" text-anchor="middle" fill="var(--warm)" font-size="10" font-weight="700">3. 抓根因</text>
        <text x="213" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">Live Mode</text>
        <text x="213" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">對比低/邊不穩</text>

        <line x1="250" y1="52" x2="260" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="262" y="16" width="74" height="72" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.2"/>
        <text x="299" y="38" text-anchor="middle" fill="var(--ok)" font-size="10" font-weight="700">4. 協作驗證</text>
        <text x="299" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">R&amp;D 換稜鏡</text>
        <text x="299" y="72" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="700">&gt;99.7% 驗收</text>

        <text x="170" y="108" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">零基礎背這四格順序，英文就不會講亂</text>
      </svg>
    </figure>`;
}

export function svgSopBlueprint() {
  return `
    <figure class="diagram-box" aria-label="英文 SOP 四框速讀定位圖">
      <svg viewBox="0 0 340 166" width="100%" role="img">
        <!-- Mock paper outline -->
        <rect x="14" y="6" width="312" height="152" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="1.3"/>
        <text x="28" y="25" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">ENGLISH PROCEDURE SHEET — 4-BOX SCAN</text>

        <!-- Box 1 -->
        <rect x="26" y="34" width="288" height="24" rx="6" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.1"/>
        <text x="36" y="50" fill="var(--accent)" font-size="10.5" font-weight="700">① Purpose 做什麼</text>
        <text x="158" y="50" fill="var(--ink-2)" font-size="9.5">看標題和第一句動詞</text>

        <!-- Box 2 -->
        <rect x="26" y="64" width="288" height="24" rx="6" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.1"/>
        <text x="36" y="80" fill="var(--warm)" font-size="10.5" font-weight="700">② Safety 動工前安全</text>
        <text x="158" y="80" fill="var(--ink-2)" font-size="9.5">找 LOTO / ESD / safe state</text>

        <!-- Box 3 -->
        <rect x="26" y="94" width="288" height="24" rx="6" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="36" y="110" fill="var(--ink)" font-size="10.5" font-weight="700">③ Tools &amp; Spec 規格</text>
        <text x="158" y="110" fill="var(--ink-2)" font-size="9.5">抓數字單位（如 0.8 N·m）</text>

        <!-- Box 4 -->
        <rect x="26" y="124" width="288" height="24" rx="6" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.1"/>
        <text x="36" y="140" fill="var(--danger)" font-size="10.5" font-weight="700">④ Stop Condition 停手</text>
        <text x="158" y="140" fill="var(--ink-2)" font-size="9.5">找 Stop if / Do not release</text>
      </svg>
      <figcaption>拿到英文文件絕不逐字翻譯！直接用眼神掃這 4 個框，30 秒就能回答主管全部追問。</figcaption>
    </figure>`;
}
