// 7 Crisp Tufte-style geometric SVG concept diagrams (industry-generalized semiconductor FSE)
// Theme-aware via CSS variables; zero bitmap bloat; verified at 375px iPhone width.

export function svgIndustryPipeline() {
  return `
    <figure class="diagram-box" aria-label="半導體設備與製程控制四大領域示意圖">
      <svg viewBox="0 0 340 232" width="100%" role="img">
        <defs>
          <marker id="arr-t" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="65" y="6" width="210" height="30" rx="15" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="170" y="25" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="600">晶圓廠 (Fab) / 先進封裝廠 (OSAT)</text>

        <line x1="170" y1="36" x2="170" y2="54" stroke="var(--accent)" stroke-width="1.6" marker-end="url(#arr-t)"/>

        <rect x="10" y="58" width="152" height="68" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="20" y="77" fill="var(--accent)" font-size="11" font-weight="700">1. Inspection 檢測</text>
        <text x="20" y="95" fill="var(--ink)" font-size="10.5">2D/3D 光學抓微小缺陷</text>
        <text x="20" y="113" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">Onto · KLA · Camtek</text>

        <rect x="178" y="58" width="152" height="68" rx="10" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.3"/>
        <text x="188" y="77" fill="var(--accent)" font-size="11" font-weight="700">2. Metrology 量測</text>
        <text x="188" y="95" fill="var(--ink)" font-size="10.5">非接觸量膜厚與關鍵尺寸</text>
        <text x="188" y="113" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">Onto · KLA · Nova</text>

        <rect x="10" y="140" width="152" height="68" rx="10" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3"/>
        <text x="20" y="159" fill="var(--warm)" font-size="11" font-weight="700">3. Litho &amp; Process</text>
        <text x="20" y="177" fill="var(--ink)" font-size="10.5">微影曝光、蝕刻、薄膜</text>
        <text x="20" y="195" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">ASML · AMAT · Lam</text>

        <rect x="178" y="140" width="152" height="68" rx="10" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="188" y="159" fill="var(--ok)" font-size="11" font-weight="700">4. Yield Analytics</text>
        <text x="188" y="177" fill="var(--ink)" font-size="10.5">AI 缺陷分類＋良率把關</text>
        <text x="188" y="195" fill="var(--ink-2)" font-size="9" font-family="var(--font-mono)">ADC · OCAP · FDC</text>

        <line x1="162" y1="92" x2="176" y2="92" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
        <line x1="162" y1="174" x2="176" y2="174" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arr-t)"/>
      </svg>
      <figcaption>半導體設備業通用四塊拼圖：<strong>抓瑕疵 (Inspection)</strong> ＋ <strong>量尺寸 (Metrology)</strong> ＋ <strong>造結構 (Process)</strong> ＋ <strong>控良率 (Analytics)</strong>。</figcaption>
    </figure>`;
}

export function svgLegoFormula() {
  return `
    <figure class="diagram-box" aria-label="萬用積木句骨公式圖解">
      <svg viewBox="0 0 340 140" width="100%" role="img">
        <rect x="8" y="10" width="104" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="60" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">First, I check</text>
        <rect x="118" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="144" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.5" font-weight="700">[ A ]</text>

        <rect x="178" y="10" width="96" height="36" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="226" y="32" text-anchor="middle" fill="var(--accent)" font-size="11.5" font-weight="700">Then, I verify</text>
        <rect x="280" y="10" width="52" height="36" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.3" stroke-dasharray="4 3"/>
        <text x="306" y="32" text-anchor="middle" fill="var(--warm)" font-size="11.5" font-weight="700">[ B ]</text>

        <line x1="144" y1="48" x2="144" y2="66" stroke="var(--warm)" stroke-width="1.4"/>
        <line x1="306" y1="48" x2="306" y2="66" stroke="var(--warm)" stroke-width="1.4"/>

        <rect x="10" y="68" width="320" height="28" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>
        <text x="20" y="86" fill="var(--ink-2)" font-size="10.5">排錯時：A = <tspan fill="var(--warm)" font-weight="700">safety state</tspan> → B = <tspan fill="var(--warm)" font-weight="700">sensor feedback</tspan></text>

        <rect x="10" y="104" width="320" height="28" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1"/>
        <text x="20" y="122" fill="var(--ink-2)" font-size="10.5">鎖蓋時：A = <tspan fill="var(--warm)" font-weight="700">torque value</tspan> → B = <tspan fill="var(--warm)" font-weight="700">cover is seated</tspan></text>
      </svg>
      <figcaption>青色骨架固定不動、橘色虛線框依現場替換——背 1 條句骨就能融會貫通 10 個場景。</figcaption>
    </figure>`;
}

export function svgEsdLoto() {
  return `
    <figure class="diagram-box" aria-label="更換電路板安全五步驟示意圖">
      <svg viewBox="0 0 340 124" width="100%" role="img">
        <defs>
          <marker id="arr-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="4" y="14" width="60" height="74" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.1"/>
        <text x="34" y="34" text-anchor="middle" fill="var(--accent)" font-size="9.5" font-weight="700">1. 核對</text>
        <text x="34" y="52" text-anchor="middle" fill="var(--ink)" font-size="9">料號 PN</text>
        <text x="34" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">核准 SOP</text>
        <line x1="64" y1="51" x2="71" y2="51" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="72" y="14" width="60" height="74" rx="8" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.2"/>
        <text x="102" y="34" text-anchor="middle" fill="var(--danger)" font-size="9.5" font-weight="700">2. 斷電</text>
        <text x="102" y="52" text-anchor="middle" fill="var(--ink)" font-size="9">LOTO 上鎖</text>
        <text x="102" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">確認無電</text>
        <line x1="132" y1="51" x2="139" y2="51" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="140" y="14" width="60" height="74" rx="8" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.2"/>
        <text x="170" y="34" text-anchor="middle" fill="var(--warm)" font-size="9.5" font-weight="700">3. 防靜電</text>
        <text x="170" y="52" text-anchor="middle" fill="var(--ink)" font-size="9">ESD 手環</text>
        <text x="170" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">接地墊</text>
        <line x1="200" y1="51" x2="207" y2="51" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="208" y="14" width="60" height="74" rx="8" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="238" y="34" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="700">4. 標記</text>
        <text x="238" y="52" text-anchor="middle" fill="var(--ink)" font-size="9">紀錄線頭</text>
        <text x="238" y="68" text-anchor="middle" fill="var(--ink-2)" font-size="8.5">再拆裝</text>
        <line x1="268" y1="51" x2="275" y2="51" stroke="var(--accent)" stroke-width="1.2" marker-end="url(#arr-s)"/>

        <rect x="276" y="14" width="60" height="74" rx="8" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.2"/>
        <text x="306" y="34" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="700">5. 驗證</text>
        <text x="306" y="52" text-anchor="middle" fill="var(--ink)" font-size="9">送電點檢</text>
        <text x="306" y="68" text-anchor="middle" fill="var(--ok)" font-size="8.5">功能測試</text>

        <text x="170" y="110" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">外商設備安全紅線：絕不為了省時間跳過 LOTO 或 ESD</text>
      </svg>
    </figure>`;
}

export function svgSensorActuator() {
  return `
    <figure class="diagram-box" aria-label="Sensor 與 Actuator 故障隔離決策圖">
      <svg viewBox="0 0 340 166" width="100%" role="img">
        <rect x="52" y="8" width="236" height="30" rx="8" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.2"/>
        <text x="170" y="27" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">PLC 已送出動作指令 (Command Sent)</text>

        <line x1="115" y1="38" x2="88" y2="62" stroke="var(--ink-2)" stroke-width="1.2"/>
        <line x1="225" y1="38" x2="252" y2="62" stroke="var(--ink-2)" stroke-width="1.2"/>

        <rect x="10" y="62" width="152" height="40" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.2"/>
        <text x="86" y="80" text-anchor="middle" fill="var(--danger)" font-size="10.5" font-weight="700">機構沒動 No Movement</text>
        <text x="86" y="95" text-anchor="middle" fill="var(--ink-2)" font-size="9">→ 往 Actuator 驅動端查</text>

        <rect x="178" y="62" width="152" height="40" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.2"/>
        <text x="254" y="80" text-anchor="middle" fill="var(--warm)" font-size="10.5" font-weight="700">有動卻報警 Moved + Fault</text>
        <text x="254" y="95" text-anchor="middle" fill="var(--ink-2)" font-size="9">→ 往 Sensor 回饋端查</text>

        <rect x="10" y="114" width="152" height="44" rx="8" fill="var(--surface)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="86" y="132" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="600">查電源 / 氣源 / 電磁閥</text>
        <text x="86" y="148" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">Power · Air · Solenoid Valve</text>

        <rect x="178" y="114" width="152" height="44" rx="8" fill="var(--surface)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="254" y="132" text-anchor="middle" fill="var(--ink)" font-size="9.5" font-weight="600">查位置 / 訊號 / 配線 / 時序</text>
        <text x="254" y="148" text-anchor="middle" fill="var(--ink-2)" font-size="8.8">Position · Wiring · Timing</text>
      </svg>
      <figcaption>設備 FSE 面試必考分流法：分開確認<strong>指令 (Command)</strong>、<strong>實體動作 (Movement)</strong>、<strong>感測回饋 (Feedback)</strong>。</figcaption>
    </figure>`;
}

export function svgYieldTrap() {
  return `
    <figure class="diagram-box" aria-label="良率不等於誤判率視覺拆解圖">
      <svg viewBox="0 0 340 162" width="100%" role="img">
        <rect x="20" y="8" width="300" height="28" rx="8" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="170" y="26" text-anchor="middle" fill="var(--ink)" font-size="11.5" font-weight="700">100% 進檢測機台的產品</text>

        <line x1="115" y1="36" x2="88" y2="58" stroke="var(--ink-2)" stroke-width="1.2"/>
        <line x1="225" y1="36" x2="250" y2="58" stroke="var(--ink-2)" stroke-width="1.2"/>

        <rect x="14" y="58" width="148" height="44" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.3"/>
        <text x="88" y="77" text-anchor="middle" fill="var(--ok)" font-size="11.5" font-weight="700">99.75% 判定通過</text>
        <text x="88" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">（可能還藏「漏檢」Escape）</text>

        <rect x="178" y="58" width="148" height="44" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.3"/>
        <text x="252" y="77" text-anchor="middle" fill="var(--danger)" font-size="11.5" font-weight="700">0.25% 判定不通過</text>
        <text x="252" y="93" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">真壞掉 ＋ 誤殺 混在一起！</text>

        <line x1="220" y1="102" x2="195" y2="120" stroke="var(--danger)" stroke-width="1.2"/>
        <line x1="284" y1="102" x2="295" y2="120" stroke="var(--danger)" stroke-width="1.2"/>

        <rect x="142" y="120" width="94" height="32" rx="7" fill="var(--surface)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="189" y="140" text-anchor="middle" fill="var(--ink)" font-size="10.5" font-weight="600">真不良品</text>

        <rect x="244" y="120" width="88" height="32" rx="7" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.1" stroke-dasharray="4 2"/>
        <text x="288" y="140" text-anchor="middle" fill="var(--warm)" font-size="10.5" font-weight="700">過殺誤判</text>

        <rect x="14" y="120" width="118" height="32" rx="7" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.1"/>
        <text x="73" y="140" text-anchor="middle" fill="var(--danger)" font-size="10.5" font-weight="700">兩者不能直接換算</text>
      </svg>
      <figcaption>檢測量測業數據鐵律：<strong>Not necessarily. Yield and misjudgment rate are different metrics.</strong></figcaption>
    </figure>`;
}

export function svgOpticalFlow() {
  return `
    <figure class="diagram-box" aria-label="3D光學檢測問題隔離四步驟圖">
      <svg viewBox="0 0 340 120" width="100%" role="img">
        <defs>
          <marker id="arr-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
            <path d="M 1 1 L 9 5 L 1 9 z" fill="var(--accent)"/>
          </marker>
        </defs>
        <rect x="4" y="16" width="74" height="72" rx="9" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.2"/>
        <text x="41" y="38" text-anchor="middle" fill="var(--danger)" font-size="10" font-weight="700">1. 現象</text>
        <text x="41" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">3D 量測不穩</text>
        <text x="41" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">良率 ~95%</text>
        <line x1="78" y1="52" x2="88" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="90" y="16" width="74" height="72" rx="9" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.2"/>
        <text x="127" y="38" text-anchor="middle" fill="var(--ink)" font-size="10" font-weight="700">2. 排除軟體</text>
        <text x="127" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">調參數無效</text>
        <text x="127" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">不盲目硬調</text>
        <line x1="164" y1="52" x2="174" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="176" y="16" width="74" height="72" rx="9" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.2"/>
        <text x="213" y="38" text-anchor="middle" fill="var(--warm)" font-size="10" font-weight="700">3. 抓根因</text>
        <text x="213" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">看即時影像</text>
        <text x="213" y="72" text-anchor="middle" fill="var(--ink-2)" font-size="9">對比低/邊不穩</text>
        <line x1="250" y1="52" x2="260" y2="52" stroke="var(--accent)" stroke-width="1.4" marker-end="url(#arr-o)"/>

        <rect x="262" y="16" width="74" height="72" rx="9" fill="var(--ok-soft)" stroke="var(--ok-border)" stroke-width="1.2"/>
        <text x="299" y="38" text-anchor="middle" fill="var(--ok)" font-size="10" font-weight="700">4. 協作驗證</text>
        <text x="299" y="56" text-anchor="middle" fill="var(--ink)" font-size="9.5">改光學配置</text>
        <text x="299" y="72" text-anchor="middle" fill="var(--ok)" font-size="9.5" font-weight="700">&gt;99.7% 驗收</text>

        <text x="170" y="108" text-anchor="middle" fill="var(--ink-2)" font-size="9.5">背這四格敘事順序，講技術案例就條理分明</text>
      </svg>
    </figure>`;
}

export function svgSopBlueprint() {
  return `
    <figure class="diagram-box" aria-label="英文 SOP 四框速讀定位圖">
      <svg viewBox="0 0 340 166" width="100%" role="img">
        <rect x="14" y="6" width="312" height="152" rx="12" fill="var(--surface)" stroke="var(--border)" stroke-width="1.3"/>
        <text x="28" y="25" fill="var(--ink-2)" font-size="9.5" font-family="var(--font-mono)">ENGLISH PROCEDURE SHEET — 4-BOX SCAN</text>

        <rect x="26" y="34" width="288" height="24" rx="6" fill="var(--accent-soft)" stroke="var(--accent-border)" stroke-width="1.1"/>
        <text x="36" y="50" fill="var(--accent)" font-size="10.5" font-weight="700">① Purpose 做什麼</text>
        <text x="158" y="50" fill="var(--ink-2)" font-size="9.5">看標題與第一句動詞</text>

        <rect x="26" y="64" width="288" height="24" rx="6" fill="var(--warm-soft)" stroke="var(--warm-border)" stroke-width="1.1"/>
        <text x="36" y="80" fill="var(--warm)" font-size="10.5" font-weight="700">② Safety 動工前安全</text>
        <text x="158" y="80" fill="var(--ink-2)" font-size="9.5">找 LOTO / ESD / safe state</text>

        <rect x="26" y="94" width="288" height="24" rx="6" fill="var(--surface-tint)" stroke="var(--border)" stroke-width="1.1"/>
        <text x="36" y="110" fill="var(--ink)" font-size="10.5" font-weight="700">③ Tools &amp; Spec 規格</text>
        <text x="158" y="110" fill="var(--ink-2)" font-size="9.5">抓數字單位（如 0.8 N·m）</text>

        <rect x="26" y="124" width="288" height="24" rx="6" fill="var(--danger-soft)" stroke="var(--danger-border)" stroke-width="1.1"/>
        <text x="36" y="140" fill="var(--danger)" font-size="10.5" font-weight="700">④ Stop Condition 停手</text>
        <text x="158" y="140" fill="var(--ink-2)" font-size="9.5">找 Stop if / Do not release</text>
      </svg>
      <figcaption>拿到任何外商英文 Procedure 絕不逐字翻譯！直接掃這 4 個框，30 秒就能精準口頭解釋。</figcaption>
    </figure>`;
}
