import {
  Page,
  TableOfContents,
  Section,
  Text,
  Callout,
  Diagram,
  Steps,
  Table,
  Bars,
  Properties,
  Segmented,
  useGrokTheme,
  useState,
  type ReactNode,
} from "@/components/canvas";

// 정류장, 노선, 걷는 시간은 모두 예시 값이다.
const DEMO = "/widgets/old-tablet-bus-board/demo.html";

/* ---------- 글 안에서만 쓰는 작은 부품 ---------- */

function Mono({ children }: { children: ReactNode }) {
  const theme = useGrokTheme();
  return (
    <code style={{ fontFamily: theme.font.mono, fontSize: "0.9em", background: theme.fill.secondary, borderRadius: theme.radius.sm, padding: "1px 5px", overflowWrap: "anywhere" }}>
      {children}
    </code>
  );
}

function CodeBox({ text, wrap }: { text: string; wrap?: boolean }) {
  const theme = useGrokTheme();
  return (
    <pre
      tabIndex={0}
      style={{
        margin: 0,
        background: theme.fill.secondary,
        borderRadius: theme.radius.md,
        padding: "14px 16px",
        fontFamily: theme.font.mono,
        fontSize: theme.font.code.fontSize,
        lineHeight: theme.font.code.lineHeight,
        color: theme.text.primary,
        overflowX: "auto",
        whiteSpace: wrap ? "pre-wrap" : "pre",
        wordBreak: wrap ? "keep-all" : undefined,
        overflowWrap: wrap ? "anywhere" : undefined,
      }}
    >
      {text}
    </pre>
  );
}

function More({ label, children }: { label: string; children: ReactNode }) {
  const theme = useGrokTheme();
  return (
    <details>
      <summary style={{ ...theme.font.subtext, color: theme.text.primary, cursor: "pointer" }}>{label}</summary>
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 12 }}>{children}</div>
    </details>
  );
}

function Panel({ children }: { children: ReactNode }) {
  const theme = useGrokTheme();
  return (
    <div className="cv-card cv-figure" style={{ border: `1px solid ${theme.border.weak}`, borderRadius: theme.radius.xl, display: "flex", flexDirection: "column", gap: 16 }}>
      {children}
    </div>
  );
}

function Note({ children }: { children: ReactNode }) {
  const theme = useGrokTheme();
  return <p style={{ margin: 0, ...theme.font.caption, color: theme.text.secondary }}>{children}</p>;
}

function Slider({ id, label, value, min, max, step, show, onChange }: { id: string; label: string; value: number; min: number; max: number; step: number; show: string; onChange: (v: number) => void }) {
  const theme = useGrokTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label htmlFor={id} style={{ ...theme.font.subtext, color: theme.text.secondary, display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
        <span style={{ fontSize: theme.font.body2.fontSize }}>{label}</span>
        <output htmlFor={id} style={{ color: theme.text.primary, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
          {show}
        </output>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={show}
        onChange={(e) => {
          const next = Number(e.currentTarget.value);
          if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)));
        }}
        style={{ width: "100%", minWidth: 0, minHeight: 36, margin: 0, accentColor: theme.text.accent }}
      />
    </div>
  );
}

const minSec = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.round(s % 60);
  return m === 0 ? `${r}초` : r === 0 ? `${m}분` : `${m}분 ${r}초`;
};
const num = (n: number) => n.toLocaleString("ko-KR");

/* ---------- 실제 화면과 같은 상태 규칙 ---------- */

type StateKey = "easy" | "pack" | "go" | "run" | "miss";

function judge(eta: number, walk: number, buffer: number): StateKey {
  const lead = eta - (walk + buffer);
  if (lead > 180) return "easy";
  if (lead > 60) return "pack";
  if (eta >= walk) return "go";
  if (eta >= walk * 0.8) return "run";
  return "miss";
}

const AXIS = 900; // 막대에 보이는 시간: 도착 15분 전까지

function DepartureLab() {
  const theme = useGrokTheme();
  const [eta, setEta] = useState(480);
  const [walk, setWalk] = useState(300);
  const [buffer, setBuffer] = useState(60);
  const now = judge(eta, walk, buffer);
  const lead = eta - (walk + buffer);
  const goTop = walk + buffer + 60;
  const packTop = walk + buffer + 180;
  const zones: { key: StateKey; label: string; from: number; to: number; range: string; color: string }[] = [
    { key: "miss", label: "놓쳤어요", from: 0, to: walk * 0.8, range: `${minSec(walk * 0.8)}보다 적게 남음`, color: theme.border.strong },
    { key: "run", label: "뛰면 가능해요!", from: walk * 0.8, to: walk, range: `${minSec(walk * 0.8)} 이상 ${minSec(walk)} 미만`, color: theme.text.danger },
    { key: "go", label: "지금 출발!", from: walk, to: goTop, range: `${minSec(walk)} 이상 ${minSec(goTop)} 이하`, color: theme.fill.accent },
    { key: "pack", label: "슬슬 짐 싸요", from: goTop, to: packTop, range: `${minSec(goTop)} 초과 ${minSec(packTop)} 이하`, color: theme.text.warning },
    { key: "easy", label: "아직 여유 있어요", from: packTop, to: AXIS, range: `${minSec(packTop)}보다 많이 남음`, color: theme.text.success },
  ];
  const pct = (s: number) => (Math.min(AXIS, Math.max(0, s)) / AXIS) * 100;
  const current = zones.find((z) => z.key === now)!;
  return (
    <Panel>
      <div aria-live="polite">
        <div style={{ fontSize: theme.font.metric.fontSize, lineHeight: theme.font.metric.lineHeight, fontWeight: 600, color: theme.text.primary }}>{current.label}</div>
        <div style={{ ...theme.font.subtext, color: theme.text.secondary }}>
          {lead >= 0
            ? `출발까지 ${minSec(lead)} 남음`
            : eta > walk
              ? `지금 나가면 버스보다 ${minSec(eta - walk)} 먼저 도착`
              : eta === walk
                ? "지금 나가면 버스와 함께 도착"
                : `걸어가면 버스보다 ${minSec(walk - eta)} 늦음`}
        </div>
      </div>
      <div>
        <div style={{ position: "relative", height: 34 }} aria-hidden="true">
          <div style={{ position: "absolute", left: 0, right: 0, top: 8, height: 18, borderRadius: theme.radius.sm, overflow: "hidden", background: theme.fill.secondary }}>
            {zones.map((z) => (
              <span key={z.key} style={{ position: "absolute", top: 0, bottom: 0, left: `${pct(z.from)}%`, width: `${Math.max(0, pct(z.to) - pct(z.from))}%`, background: z.color, opacity: z.key === now ? 1 : 0.35 }} />
            ))}
          </div>
          <span style={{ position: "absolute", top: 0, height: 34, width: 3, marginLeft: -1.5, left: `${pct(eta)}%`, background: theme.text.primary, borderRadius: 2 }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", ...theme.font.caption, color: theme.text.secondary }} aria-hidden="true">
          <span>도착</span>
          <span>5분 전</span>
          <span>10분 전</span>
          <span>15분 전</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {[...zones].reverse().map((z) => (
          <div key={z.key} style={{ display: "grid", gridTemplateColumns: "14px minmax(0, 9.5em) minmax(0, 1fr)", gap: 10, alignItems: "baseline", padding: "4px 8px", borderRadius: theme.radius.sm, background: z.key === now ? theme.fill.secondary : undefined }}>
            <span style={{ width: 12, height: 12, borderRadius: 3, background: z.color, alignSelf: "center" }} aria-hidden="true" />
            <span style={{ ...theme.font.subtext, fontWeight: z.key === now ? 600 : 400, color: theme.text.primary }}>{z.label}</span>
            <span style={{ ...theme.font.body2, color: theme.text.secondary, fontVariantNumeric: "tabular-nums" }}>{z.range}</span>
          </div>
        ))}
      </div>
      <Slider id="bus-eta" label="버스 도착까지" value={eta} min={0} max={AXIS} step={10} show={minSec(eta)} onChange={setEta} />
      <Slider id="bus-walk" label="걷는 시간" value={walk} min={60} max={600} step={30} show={minSec(walk)} onChange={setWalk} />
      <Slider id="bus-buffer" label="여유 시간" value={buffer} min={0} max={180} step={30} show={minSec(buffer)} onChange={setBuffer} />
      <Note>걷는 시간 5분과 여유 1분은 예시 값입니다.</Note>
    </Panel>
  );
}

/* ---------- 하루 호출 수 ---------- */

type PresetKey = "start" | "fit" | "two" | "custom";
const PRESETS: Record<Exclude<PresetKey, "custom">, { label: string; day: number; night: number; stops: number }> = {
  start: { label: "처음: 60초", day: 60, night: 1, stops: 1 },
  fit: { label: "바꾼 뒤: 90초", day: 90, night: 15, stops: 1 },
  two: { label: "정류장 2곳: 150초", day: 150, night: 15, stops: 2 },
};
const LIMIT = 1000;

function QuotaLab() {
  const [preset, setPreset] = useState<PresetKey>("start");
  const [day, setDay] = useState(PRESETS.start.day);
  const [night, setNight] = useState(PRESETS.start.night);
  const [stops, setStops] = useState(PRESETS.start.stops);
  const dayCalls = Math.floor((17 * 3600) / day) * stops;
  const nightCalls = Math.floor((7 * 60) / night) * stops;
  const total = dayCalls + nightCalls;
  const over = total > LIMIT;
  const custom = <T,>(set: (v: T) => void) => (v: T) => {
    setPreset("custom");
    set(v);
  };
  return (
    <Panel>
      <Segmented<PresetKey>
        options={(Object.keys(PRESETS) as (keyof typeof PRESETS)[]).map((k) => ({ value: k, label: PRESETS[k].label }))}
        value={preset}
        onChange={(k) => {
          if (k === "custom") return;
          setPreset(k);
          setDay(PRESETS[k].day);
          setNight(PRESETS[k].night);
          setStops(PRESETS[k].stops);
        }}
      />
      <Bars
        emphasis={0}
        bars={[
          { label: "이 설정", value: total, display: `${num(total)}번` },
          { label: "하루 한도", value: LIMIT, display: `${num(LIMIT)}번` },
        ]}
      />
      <div aria-live="polite">
        <Callout lead={over ? `한도를 ${num(total - LIMIT)}번 넘습니다` : `한도까지 ${num(LIMIT - total)}번 남습니다`} tone={over ? "danger" : "success"}>
          낮 {num(dayCalls)}번 + 밤 {num(nightCalls)}번 = {num(total)}번
        </Callout>
      </div>
      <Slider id="quota-day" label="낮(06~23시) 조회 간격" value={day} min={30} max={300} step={10} show={`${day}초`} onChange={custom(setDay)} />
      <Slider id="quota-night" label="밤(23~06시) 조회 간격" value={night} min={1} max={60} step={1} show={`${night}분`} onChange={custom(setNight)} />
      <Slider id="quota-stops" label="조회하는 정류장" value={stops} min={1} max={3} step={1} show={`${stops}곳`} onChange={custom(setStops)} />
      <Note>버튼 세 개는 실제로 거쳐 온 설정입니다. 버스 API 호출만 셉니다. 지하철 API는 한도가 따로 있습니다. 낮은 17시간, 밤은 7시간으로 계산합니다.</Note>
    </Panel>
  );
}

/* ---------- 코드와 요청문 ---------- */

const TOUCHLOCK_C = `/* touchlock: 입력 장치를 독점해 안드로이드가 터치를 받지 못하게 한다.
   사용: touchlock /dev/input/eventN  (끌 때까지 돈다. 끝나면 터치가 돌아온다) */
#include <fcntl.h>
#include <stdio.h>
#include <unistd.h>
#include <sys/ioctl.h>
#include <linux/input.h>

int main(int argc, char **argv) {
    if (argc < 2) { fprintf(stderr, "usage: %s /dev/input/eventN\\n", argv[0]); return 2; }
    int fd = open(argv[1], O_RDONLY);
    if (fd < 0) { perror("open"); return 1; }
    if (ioctl(fd, EVIOCGRAB, 1) != 0) { perror("EVIOCGRAB"); return 1; }
    FILE *p = fopen("/data/local/tmp/touchlock.pid", "w");
    if (p) { fprintf(p, "%d\\n", (int)getpid()); fclose(p); }
    struct input_event ev;
    while (read(fd, &ev, sizeof ev) > 0) { /* 읽고 버린다 */ }
    return 0;
}`;

const TOUCHLOCK_SH = `# 1) 만들기 (zig 0.13, 32비트 ARM 태블릿)
zig cc -target arm-linux-musleabi -static -Os -s touchlock.c -o touchlock

# 2) 터치스크린이 몇 번 장치인지 찾기: 이름에 touch가 들어간 eventN
adb shell getevent -p

# 3) 켜기 (event2 자리는 위에서 찾은 번호로)
adb shell "sh -c 'trap \\"\\" HUP; /data/local/tmp/touchlock /dev/input/event2 </dev/null >/dev/null 2>&1 &'"

# 4) 끄기 (태블릿을 다시 켜도 풀린다)
adb shell 'kill $(cat /data/local/tmp/touchlock.pid)'`;

const KEEPER_SH = `#!/system/bin/sh
# 30초마다 스페이스 키를 보내 전체 화면으로 되돌린다
echo $$ > /data/local/tmp/fskeeper.pid
while true; do
  input keyevent 62
  sleep 30
done`;

const REQUEST = `안 쓰는 안드로이드 태블릿에 띄울 버스·지하철 도착 화면을 HTML 파일 하나로 만들어 줘.

- 서버 없이 태블릿 크롬에서 파일로 바로 연다. 바깥 라이브러리는 쓰지 않는다.
- 옛 브라우저에서도 돌게 let, const, 화살표 함수, fetch, Promise를 빼고 ES5와 XMLHttpRequest로 쓴다.
- 맨 위 설정 칸에서 API 키, 정류장 ID, 노선 번호, 걷는 시간(초), 여유 시간(초), 지하철역 이름, 호선, 방향을 바꿀 수 있게 한다.
- 출발까지 남은 시간 = 도착까지 남은 시간 − (걷는 시간 + 여유 시간)
- 3분 넘게 남으면 "아직 여유 있어요", 1분 넘게 남으면 "슬슬 짐 싸요", 걸어서 탈 수 있으면 "지금 출발!", 걷는 시간의 80% 이상이면 "뛰면 가능해요!"를 띄운다.
- 걷는 시간의 80%보다 빨리 오는 버스는 건너뛰고, 탈 수 있는 가장 빠른 버스를 크게 보여 준다.
- 크게 보이던 버스를 놓치면 "놓쳤어요"를 5초 띄우고 다음 버스로 넘어간다.
- 지하철은 정한 방향의 다음 열차와 그다음 열차까지 남은 시간을 아래 칸에 보여 준다. 정보를 만든 시각(recptnDt)부터 지금까지 지난 시간은 빼고 보여 준다.
- 06~23시에는 90초마다, 그 밖에는 15분마다 조회한다. 화면의 숫자는 1초마다 줄인다.
- 06~23시에 5분 넘게 새 데이터를 못 받으면 "버스 정보 갱신 실패"를 작게 띄운다.
- 화면을 누르거나 키 입력을 받으면 전체 화면으로 바뀐다.
- 서울시 지하철 API를 쓰면 화면 구석에 "서울특별시 공공데이터 사용"이라고 적는다.
- 먼저 가짜 데이터로 화면을 보여 줘. 내가 확인하면 API를 연결한다.`;

export default function Post() {
  const theme = useGrokTheme();
  return (
    <Page
      title="안 쓰는 태블릿으로 버스·지하철 도착 화면 만들기"
      summary="서랍에 있던 2013년 태블릿에 HTML 파일 하나를 넣어, 지금 나가야 하는지 알려 주는 벽걸이용 버스·지하철 도착 화면을 만들었습니다. 서버와 추가 비용은 없습니다. 막힌 곳과 푼 방법, 하루 호출 한도 계산, 따라 하는 순서를 적었습니다."
      width="column"
      lang="ko"
    >
      <TableOfContents
        items={[
          { label: "무엇을 만들었나", id: "what" },
          { label: "지금 나가야 하는지 정하는 규칙", id: "rule" },
          { label: "서버 없는 구성", id: "structure" },
          { label: "태블릿으로 오기까지", id: "path" },
          { label: "막힌 곳과 푼 방법", id: "problems" },
          { label: "하루 호출 한도 맞추기", id: "quota" },
          { label: "벽걸이용 설정", id: "wall" },
          { label: "따라 하는 순서", id: "howto" },
          { label: "남은 문제", id: "limits" },
          { label: "출처", id: "sources" },
        ]}
      />

      <Section heading="무엇을 만들었나" id="what">
        <Text>
          집에서 보는 벽걸이용 버스 도착 화면입니다. 가운데 도로에는 정류장으로 다가오는 버스가 보입니다. 왼쪽 위에는 탈 버스와 남은
          시간, 지금 나가야 하는지가 나옵니다. 아래 두 칸에는 지하철과 다른 방향 버스가 나옵니다.
        </Text>
        <figure style={{ margin: 0 }} className="cv-figure">
          <iframe
            src={DEMO}
            title="버스·지하철 도착 화면 데모. 가짜 데이터가 10배 빠르게 흐른다"
            loading="lazy"
            style={{ display: "block", width: "100%", aspectRatio: "16 / 10", border: `1px solid ${theme.border.default}`, borderRadius: theme.radius.lg, background: theme.bg.subtle }}
          />
          <figcaption style={{ ...theme.font.caption, color: theme.text.secondary, marginTop: 8 }}>
            실제 화면의 그림 코드와 상태 규칙을 옮긴 데모입니다. 정류장, 노선, 시간은 모두 가짜이고 시간은 10배 빠르게 흐릅니다.{" "}
            <a href={DEMO} target="_blank" rel="noopener">
              새 창에서 크게 보기
            </a>{" "}
            (휴대폰은 가로로)
          </figcaption>
        </figure>
        <Properties
          items={[
            { label: "만든 날", value: "2026-12-07. 다음 날 반대 방향 버스를 더함" },
            { label: "기기", value: "LG 홈보이 태블릿 LG-V507L (8.3인치, 안드로이드 4.2.2)" },
            { label: "프로그램", value: "HTML 파일 1개. 태블릿에 깔려 있던 크롬 61로 열기" },
            { label: "데이터", value: "공공데이터포털 버스 도착정보 API, 서울시 지하철 실시간 도착정보 API" },
            { label: "추가 비용", value: "0원 (있던 태블릿, 무료 API)" },
            { label: "만든 방식", value: "코드 쓰기와 태블릿에 넣기는 AI 도구(Aside)에 시킴. 회원가입, 로그인, 케이블 연결, USB 디버깅 켜기는 직접" },
          ]}
        />
      </Section>

      <Section heading="지금 나가야 하는지 정하는 규칙" id="rule">
        <Text>
          남은 시간만 보이면 걷는 시간을 빼는 계산을 볼 때마다 해야 합니다. 화면이 그 계산을 대신하고 결과를 문장으로 띄우게 했습니다.
        </Text>
        <CodeBox wrap text="출발까지 남은 시간 = 도착까지 남은 시간 − (걷는 시간 + 여유 시간)" />
        <DepartureLab />
        <Text>
          크게 보이는 버스는 탈 수 있는 버스 가운데 가장 빨리 오는 한 대입니다. 걷는 시간의 80%보다 빨리 오는 버스는 뛰어도 어렵다고
          보고 건너뜁니다. 타려던 버스를 놓치면 5초 동안 「놓쳤어요」를 띄운 뒤 다음 버스로 넘어갑니다. 80%와 5초는 코드에 적어 둔
          값입니다. 바꿔 써도 됩니다.
        </Text>
      </Section>

      <Section heading="서버 없는 구성" id="structure">
        <Text>
          필요한 것은 태블릿, 와이파이, 충전기입니다. 태블릿의 크롬으로 HTML 파일을 엽니다. 이 파일이 API(다른 프로그램이 데이터를 받아
          가는 창구) 두 곳을 직접 부릅니다.
        </Text>
        <Diagram
          nodes={[
            { id: "bus", label: "버스 API", detail: "공공데이터포털" },
            { id: "sub", label: "지하철 API", detail: "서울시" },
            { id: "tab", label: "태블릿 크롬", detail: "HTML 파일 하나가 두 API를 부름" },
            { id: "view", label: "화면", detail: "남은 시간을 1초마다 다시 계산" },
          ]}
          edges={[
            { from: "bus", to: "tab" },
            { from: "sub", to: "tab" },
            { from: "tab", to: "view" },
          ]}
        />
        <Text>
          두 API가 브라우저의 직접 요청을 받아 주어서(CORS 허용, 2026-12-07 확인) 중간 서버를 두지 않았습니다. 다른 지역의 버스 API도
          같은지는 확인하지 않았습니다.
        </Text>
        <Callout lead="키가 든 파일은 밖에 올리지 않습니다" tone="warning">
          API 키(내 사용량을 세는 비밀번호 같은 값)가 HTML 파일 안에 들어 있습니다. 이 파일을 웹에 올리거나 남에게 보내면 키도 함께
          나갑니다.
        </Callout>
      </Section>

      <Section heading="태블릿으로 오기까지" id="path">
        <Steps
          steps={[
            {
              title: "작은 보드로 시작",
              detail: (
                <>
                  개발 보드(NU40 DK)와 0.96인치 화면(128×64)으로 버스 출발 알림을 쓰고 있었습니다. 공개 저장소{" "}
                  <a href="https://github.com/haeun2525/nu40-commute">nu40-commute</a>를 버스용으로 고친 것입니다. 화면이 작아서 7~8인치로
                  키우고 싶었습니다.
                </>
              ),
            },
            {
              title: "같은 보드로는 큰 화면이 안 됨",
              detail:
                "보드의 칩(nRF52840)은 RAM이 256KB이고 보드에는 영상 출력(HDMI)이 없습니다. 7인치 화면 한 장(800×480)은 점마다 1바이트만 써도 384KB입니다.",
            },
            {
              title: "라즈베리파이는 품절",
              detail:
                "라즈베리파이 Zero 2 W와 7인치 화면으로 약 6만 원을 잡았습니다. 찾아본 국내 판매처 세 곳이 모두 품절이었고, 해외 판매 가격은 5만~18만 원이었습니다(2026-12-07 기준).",
            },
            {
              title: "서랍 속 태블릿",
              detail:
                "8.3인치 LG 태블릿이 있었습니다. 켜면 계속 재부팅돼서 고칠 수 있을지 알 수 없었는데, 충전을 하니 정상으로 켜졌습니다. 다른 태블릿은 정류장 화면으로만 쓰기에 아까웠습니다.",
            },
          ]}
        />
      </Section>

      <Section heading="막힌 곳과 푼 방법" id="problems">
        <Section heading="데이터를 받을 때">
          <Table
            columns={["막힌 곳", "원인", "푼 방법"]}
            rows={[
              [
                "버스 숫자가 안 나올 위험",
                "버스 API 서버가 TLS 1.2(보안 연결 방식)만 받습니다. 안드로이드 4.2(API 17)는 앱이 쓰는 TLS 1.2가 기본으로 꺼져 있습니다. API 20부터 기본으로 켜집니다.",
                "기본 브라우저를 쓰지 않고 크롬 61로 열었습니다. 크롬은 29판부터 TLS 1.2를 지원합니다.",
              ],
              [
                "옛 기기에서 최신 문법이 안 돌아갈 위험",
                "2013년 태블릿에 기본으로 든 브라우저는 최신 자바스크립트를 모릅니다.",
                "기본 브라우저로 열어도 돌아가게 let, 화살표 함수, fetch를 빼고 옛 문법(ES5)과 XMLHttpRequest로 썼습니다.",
              ],
              [
                "지하철 API 오류",
                "시험용 키(sample)로 불렀습니다. 안내에 따르면 시험용 키로는 서울역만 조회할 수 있습니다.",
                "서울 열린데이터광장에서 「실시간 지하철 인증키」를 따로 신청했습니다. 바로 나왔습니다.",
              ],
              [
                "지하철 방향이 반대",
                "상행과 하행이 어느 쪽인지 잘못 알았습니다.",
                "응답에 든 행선지(trainLineNm)를 보고 문구를 고쳤습니다.",
              ],
            ]}
          />
        </Section>
        <Section heading="태블릿을 연결할 때">
          <Table
            columns={["막힌 곳", "원인", "푼 방법"]}
            rows={[
              ["맥에 태블릿이 안 보임", "충전만 되는 케이블이었습니다.", "데이터 케이블로 바꿨습니다."],
              ["「읽을 수 없는 디스크」 경고", "태블릿이 드라이버용 가상 디스크를 함께 연결합니다.", "무시(Ignore)를 눌렀습니다."],
              [
                "AI 도구에서 태블릿이 안 잡힘",
                "AI 도구의 작업 공간이 USB 장치 접근을 막았습니다.",
                <>
                  직접 연 터미널에서 <Mono>adb tcpip 5555</Mono>를 한 번 실행하고, 그 뒤로는 와이파이로 연결했습니다. adb는 안드로이드 기기를
                  PC에서 조작하는 도구입니다. 태블릿을 다시 켜면 이 연결은 풀립니다.
                </>,
              ],
            ]}
          />
        </Section>
      </Section>

      <Section heading="하루 호출 한도 맞추기" id="quota">
        <Text>
          무료 API에는 하루 호출 한도가 있습니다. 쓴 버스 API의 개발계정(신청하면 바로 받는 기본 등급)은 하루 1,000번입니다. 서울시의 실시간
          지하철 API도 하루 최대 1,000번입니다.
        </Text>
        <Text>
          처음 만든 화면은 60초마다 버스를 조회했습니다. 하루 종일 켜 두면 1,440번이라 한도를 넘습니다. 낮에는 90초마다, 밤에는 15분마다
          조회하도록 바꿨습니다. 정류장을 한 곳 더한 뒤에는 낮 간격을 150초로 늘렸습니다.
        </Text>
        <QuotaLab />
        <Text>
          조회와 조회 사이에는 마지막으로 받은 도착 시각까지 남은 시간을 1초씩 줄여 보여 줍니다. 그사이 버스가 늦어지면 다음 조회 때 숫자가
          바뀝니다.
        </Text>
        <Text>
          한 정류장의 노선들은 응답 한 번에 함께 옵니다. 노선을 늘려도 호출 수는 그대로이고, 정류장을 늘리면 그만큼 늘어납니다. 크롬에 같은
          탭이 여러 개 있으면 탭마다 조회할 수 있어서 하나만 남깁니다.
        </Text>
      </Section>

      <Section heading="벽걸이용 설정" id="wall">
        <Section heading="화면 켜 두기">
          <Text>
            설정의 태블릿 정보에서 소프트웨어 정보를 열고 빌드 번호를 7번 누르면 개발자 옵션이 열립니다. 메뉴 이름은 기종마다 다를 수
            있습니다. 개발자 옵션에서 「켜진 상태로 유지」를 켜면 충전하는 동안 화면이 꺼지지 않습니다. 자동 회전은 끄고 가로로 고정했습니다. 이 글의 adb 명령을 쓰려면 같은 곳에서 「USB
            디버깅」도 켭니다.
          </Text>
          <Text>
            화면 잠금은 「없음」으로 둡니다. 잠금 화면이 남아 있으면, 터치를 잠근 태블릿은 화면을 껐다 켰을 때 잠금을 풀 수 없습니다.
          </Text>
        </Section>
        <Section heading="터치 잠그기">
          <Text>
            안드로이드 4.2에는 화면 고정 기능이 없습니다. 터치스크린 입력을 독점하는 작은 C 프로그램을 태블릿에서 돌려 터치를 막았습니다.
            루팅(관리자 권한을 여는 작업)은 필요 없었고, 전원 버튼은 그대로 작동합니다.
          </Text>
          <More label="터치 잠금 코드와 명령 보기">
            <CodeBox text={TOUCHLOCK_C} />
            <Text>만든 파일은 adb push로 /data/local/tmp에 넣고 실행 권한을 줍니다. 장치 번호는 기기마다 다릅니다.</Text>
            <CodeBox text={TOUCHLOCK_SH} />
          </More>
        </Section>
        <Section heading="전체 화면으로 되돌리기">
          <Text>
            화면을 껐다 켜면 전체 화면이 풀립니다. 페이지가 키 입력을 받으면 전체 화면으로 바뀌게 만들고, 태블릿에서 30초마다 스페이스 키를
            보내는 스크립트를 돌렸습니다.
          </Text>
          <More label="스크립트 보기">
            <CodeBox text={KEEPER_SH} />
          </More>
        </Section>
        <Callout lead="오래된 배터리는 가끔 확인합니다" tone="warning">
          오래된 기기를 계속 충전하면 배터리가 부풀 수 있습니다. 가끔 뒷면이 볼록해졌는지 봅니다.
        </Callout>
      </Section>

      <Section heading="따라 하는 순서" id="howto">
        <Text>
          버스 API의 주소와 응답 형식은 지역마다 다릅니다. 코드 전체를 싣는 대신, 만든 화면의 조건을 AI에 줄 요청문으로 정리했습니다.
        </Text>
        <Steps
          steps={[
            {
              title: "정류장 지역에 맞는 버스 API를 신청합니다",
              detail: "공공데이터포털(data.go.kr)에 로그인해 활용신청을 합니다. 지역별 이름은 아래 표에 있습니다. 정류장 ID를 찾는 정류소 조회 API도 함께 신청합니다.",
            },
            {
              title: "지하철도 볼 때는 인증키를 하나 더 받습니다",
              detail: "서울 열린데이터광장(data.seoul.go.kr)의 인증키 신청에서 「실시간 지하철 인증키」를 고릅니다. 일반 인증키와 다릅니다. 역에 따라 정보가 없을 수 있어 내 역부터 조회해 봅니다.",
            },
            {
              title: "내 정류장 ID를 찾습니다",
              detail: "정류소 조회 API의 안내에 나온 요청 주소에 내 키와 정류장 이름을 넣고 브라우저 주소창에서 엽니다. 결과에 정류장 ID가 나옵니다. 서울과 경기 밖의 도시는 도시코드도 함께 넣습니다. 같은 이름의 정류장이 길 양쪽에 있으면 ID가 두 개입니다. 지도 앱의 노선도에서 다음 정류장이 어디인지 보고 방향을 고릅니다.",
            },
            { title: "AI에 HTML 파일을 만들어 달라고 합니다", detail: "아래 요청문을 고쳐 씁니다. 키는 대화창에 붙이지 않고 받은 파일에 직접 적습니다." },
            { title: "PC 브라우저에서 먼저 확인합니다", detail: "숫자와 방향이 맞는지 지도 앱의 도착 정보와 견주어 봅니다." },
            {
              title: "태블릿에 넣고 크롬으로 엽니다",
              detail: (
                <>
                  윈도우 PC에서는 USB 연결 방식을 「미디어 동기화(MTP)」로 고르고 파일을 Download 폴더에 넣습니다. 맥에서는 adb로
                  넣었습니다. USB 디버깅을 켜고 <Mono>adb push index.html /sdcard/Download/</Mono>를 실행하면 됩니다. 크롬 주소창에{" "}
                  <Mono>file:///sdcard/Download/index.html</Mono>을 넣고, 열리면 북마크해 둡니다.
                </>
              ),
            },
            { title: "벽걸이용 설정을 합니다", detail: "앞 절의 화면 켜 두기부터 합니다. 터치 잠금은 필요할 때만 씁니다." },
          ]}
        />
        <Section heading="지역별 버스 API">
          <Table
            columns={["정류장 위치", "신청할 API (도착정보, 정류소)", "하루 한도 (개발계정)"]}
            rows={[
              ["서울", <><a href="https://www.data.go.kr/data/15000314/openapi.do">서울특별시_버스도착정보조회 서비스</a><br /><a href="https://www.data.go.kr/data/15000303/openapi.do">서울특별시_정류소정보조회 서비스</a></>, "각 1,000번"],
              ["경기", <><a href="https://www.data.go.kr/data/15080346/openapi.do">경기도_버스도착정보 조회</a><br /><a href="https://www.data.go.kr/data/15080666/openapi.do">경기도_정류소 조회</a></>, "각 1,000번"],
              ["그 밖의 도시", <><a href="https://www.data.go.kr/data/15098530/openapi.do">국토교통부_(TAGO)_버스도착정보</a><br /><a href="https://www.data.go.kr/data/15098534/openapi.do">국토교통부_(TAGO)_버스정류소정보</a></>, "각 10,000번"],
            ]}
            align={["start", "start", "end"]}
          />
          <Text>
            한도는 2026-12-25에 확인한 값입니다. TAGO(국가대중교통정보센터)가 지원하는 도시는 같은 API의 「도시코드 목록 조회」에 나옵니다.
          </Text>
        </Section>
        <Section heading="AI에 줄 요청문 (예시)">
          <Text>
            실제로 만든 화면의 조건을 모으고, 지하철 시간 보정과 출처 표시를 더해 새로 쓴 요청문입니다. 만들 때 쓴 문장 그대로는 아닙니다.
          </Text>
          <CodeBox wrap text={REQUEST} />
        </Section>
      </Section>

      <Section heading="남은 문제" id="limits">
        <Table
          columns={["문제", "지금 상태"]}
          rows={[
            ["다시 켜면 화면이 안 뜸", "크롬에서 북마크를 다시 엽니다. 터치 잠금, 전체 화면 스크립트, 와이파이 adb도 다시 켜야 합니다."],
            [
              "지하철 시간 보정",
              "서울시 안내는 정보를 만든 시각(recptnDt)과 지금 시각의 차이만큼 열차가 더 온 것으로 고쳐 쓰라고 합니다. 지금 코드에는 이 계산이 없습니다.",
            ],
            ["정확도", "화면에 나온 시간과 실제 도착 시간의 차이를 잰 기록이 없습니다."],
            ["출처 표시", "서울 열린데이터광장 약관은 결과를 보여 주는 페이지에 「서울특별시 공공데이터」를 쓴 결과라고 밝히도록 정하고 있습니다(제10조). 지금 화면에는 이 문구가 없습니다."],
          ]}
        />
      </Section>

      <Section heading="출처" id="sources">
        <Text>외부 정보는 2026-12-25에 확인했습니다.</Text>
        <Table
          columns={["내용", "출처"]}
          rows={[
            ["처음 쓴 보드의 원작", <a href="https://github.com/haeun2525/nu40-commute">haeun2525/nu40-commute (GitHub)</a>],
            ["nRF52840의 RAM 256KB", <a href="https://www.nordicsemi.com/Products/nRF52840">Nordic Semiconductor, nRF52840</a>],
            ["안드로이드의 TLS 1.2 기본값", <a href="https://developer.android.com/reference/javax/net/ssl/SSLSocket">Android Developers, SSLSocket</a>],
            ["크롬의 TLS 1.2 지원", <a href="https://chromestatus.com/feature/5197666342404096">Chrome Platform Status, TLS 1.2</a>],
            ["adb 받기와 USB 디버깅", <a href="https://developer.android.com/tools/adb?hl=ko">Android Developers, Android 디버그 브리지(adb)</a>],
            ["지하철 API, 시험용 키, 시간 보정", <a href="https://data.seoul.go.kr/dataList/OA-12764/F/1/datasetView.do">서울시 지하철 실시간 도착정보</a>],
            ["지하철 API 하루 1,000번", <a href="https://data.seoul.go.kr/together/mypage/actkeyMain.do">서울 열린데이터광장, 인증키 신청</a>],
            ["인증키 공유 금지(제7조), 출처 표시(제10조)", <a href="https://data.seoul.go.kr/etc/accessTerms.do">서울 열린데이터광장 이용약관</a>],
          ]}
        />
        <Text>
          함께 읽기: <a href="/posts/iphone-notification-shortcut-retrospective/">아이폰 알림 요약 단축어, 일주일 쓰고 지운 이유</a>
        </Text>
      </Section>
    </Page>
  );
}
