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

/* ---------- 글 안에서만 쓰는 작은 부품 ---------- */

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

const num = (n: number) => n.toLocaleString("ko-KR");

/* ---------- 실패가 쌓이는 구조 (숫자는 모두 예시) ---------- */

const PER_HOUR = 2000; // 한 시간에 쌓이는 글자 수 (예시)
const MODEL_MAX = 20000; // 모델이 한 번에 받는 글자 수 (예시)
const TAIL = 3000; // 고친 설계가 보내는 마지막 글자 수 (실제 값)

type Design = "first" | "fixed";

function FailureLab() {
  const theme = useGrokTheme();
  const [design, setDesign] = useState<Design>("first");
  const [failed, setFailed] = useState(12);
  const pile = (failed + 1) * PER_HOUR;
  const sent = design === "first" ? pile : Math.min(pile, TAIL);
  const ok = sent <= MODEL_MAX;
  const dropped = pile - sent;
  const show = `${failed}번`;
  return (
    <Panel>
      <Segmented<Design>
        options={[
          { value: "first", label: "처음 설계: 전부 보냄" },
          { value: "fixed", label: "고친 설계: 마지막 3,000자" },
        ]}
        value={design}
        onChange={setDesign}
      />
      <Bars
        emphasis={1}
        bars={[
          { label: "쌓인 알림", value: pile, display: `${num(pile)}자` },
          { label: "모델에 보내는 글", value: sent, display: `${num(sent)}자` },
          { label: "모델의 한도 (예시)", value: MODEL_MAX, display: `${num(MODEL_MAX)}자` },
        ]}
      />
      <div aria-live="polite">
        {ok ? (
          <Callout lead="이번 요약은 보낼 수 있습니다" tone="success">
            {dropped > 0 ? `앞쪽 ${num(dropped)}자는 요약에서 빠집니다.` : "쌓인 알림이 모두 요약에 들어갑니다. 성공하면 파일이 비워집니다."}
          </Callout>
        ) : (
          <Callout lead="한도를 넘어 또 실패합니다" tone="danger">
            파일이 비워지지 않아서 다음 정시에는 {num(pile + PER_HOUR)}자를 보냅니다. 손으로 비우기 전에는 돌아오지 않습니다.
          </Callout>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <label htmlFor="failed" style={{ ...theme.font.subtext, color: theme.text.secondary, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <span style={{ fontSize: theme.font.body2.fontSize }}>요약이 잇달아 실패한 횟수</span>
          <output htmlFor="failed" style={{ color: theme.text.primary, fontVariantNumeric: "tabular-nums" }}>
            {show}
          </output>
        </label>
        <input
          id="failed"
          type="range"
          min={0}
          max={24}
          step={1}
          value={failed}
          aria-valuetext={show}
          onChange={(e) => {
            const next = Number(e.currentTarget.value);
            if (Number.isFinite(next)) setFailed(Math.min(24, Math.max(0, Math.round(next))));
          }}
          style={{ width: "100%", minWidth: 0, minHeight: 36, margin: 0, accentColor: theme.text.accent }}
        />
      </div>
      <Note>
        한 시간에 2,000자가 쌓이고 모델이 20,000자까지 받는다고 놓은 예시입니다. 실제 값은 재지 않았습니다. 처음 몇 번은 파일을 열지 못하는 것처럼
        길이와 상관없는 까닭으로 실패했다고 놓았습니다.
      </Note>
    </Panel>
  );
}

/* ---------- 일주일 기록 (실제 값) ---------- */

type View = "hour" | "day";

function WeekLog() {
  const [view, setView] = useState<View>("hour");
  return (
    <Panel>
      <Segmented<View>
        options={[
          { value: "hour", label: "몰린 시간대" },
          { value: "day", label: "날짜별" },
        ]}
        value={view}
        onChange={setView}
      />
      {view === "hour" ? (
        <>
          <Bars
            bars={[
              { label: "9시", value: 334, display: "334건" },
              { label: "10시", value: 490, display: "490건" },
              { label: "11시", value: 338, display: "338건" },
              { label: "13시", value: 612, display: "612건" },
            ]}
          />
          <Note>일주일 합계입니다. 알림이 많았던 네 시간대만 보였습니다.</Note>
        </>
      ) : (
        <>
          <Bars
            emphasis={3}
            bars={[
              { label: "11/16 월", value: 592, display: "592건" },
              { label: "11/17 화", value: 660, display: "660건" },
              { label: "11/18 수", value: 754, display: "754건" },
              { label: "11/19 목", value: 1082, display: "1,082건" },
              { label: "11/20 금", value: 846, display: "846건" },
              { label: "11/21 토", value: 246, display: "246건" },
              { label: "11/22 일", value: 153, display: "153건" },
              { label: "11/23 월", value: 17, display: "17건" },
            ]}
          />
          <Note>8일을 더하면 4,350건이고 하루 평균은 약 540건입니다. 첫날은 오전 10시 반부터, 마지막 날은 아침 9시 전까지만 기록했습니다.</Note>
        </>
      )}
    </Panel>
  );
}

export default function Post() {
  return (
    <Page
      title="아이폰 알림 요약 단축어, 일주일 쓰고 지운 이유"
      summary="카카오톡 알림이 너무 많아서, 앱 19개의 알림을 모아 정시마다 요약하는 아이폰 단축어를 만들었습니다. 일주일 동안 4,350건을 모았지만 쓸 데가 적어 지웠습니다. 실패가 쌓이는 구조, 요약이 쓸모없던 까닭, 아이폰에 이미 있던 기능을 적었습니다."
      width="column"
      lang="ko"
    >
      <TableOfContents
        items={[
          { label: "만들고 지운 과정", id: "result" },
          { label: "단축어 동작 방식", id: "how" },
          { label: "실패가 쌓이는 구조", id: "failure" },
          { label: "일주일 동안 모은 숫자", id: "numbers" },
          { label: "요약이 쓸모없던 까닭", id: "why" },
          { label: "아이폰에 이미 있던 기능", id: "builtin" },
          { label: "다시 만든다면", id: "next" },
          { label: "알아 둘 점", id: "notes" },
          { label: "출처", id: "sources" },
        ]}
      />

      <Section heading="만들고 지운 과정" id="result">
        <Text>
          카카오톡 알림이 너무 많아서 하나하나 볼 수 없었습니다. 알림을 쌓아 두었다가 중요한 것만 요약해서 받으려고 단축어(아이폰의 자동화
          앱)로 만들었습니다. 일주일쯤 쓰고, 쓸 데가 적어서 지웠습니다. 그동안 알게 된 것은 세 가지입니다.
        </Text>
        <Steps
          steps={[
            { title: "요약 품질이 낮았습니다", detail: "단체 채팅방의 잡담, 광고, 자동 보고가 「중요」로 올라왔습니다." },
            { title: "한 번 실패하면 계속 실패했습니다", detail: "요약이 실패하면 쌓아 둔 파일이 비워지지 않았습니다. 다음에 보낼 글이 더 길어졌습니다." },
            { title: "통계는 아이폰에 이미 있었습니다", detail: "앱별, 시간대별 알림 수는 스크린 타임에서 볼 수 있었습니다. 따로 쌓을 까닭이 약했습니다." },
          ]}
        />
        <Properties
          items={[
            { label: "기간", value: "2026-11-15부터 2026-11-23까지. 마지막 날 지움" },
            { label: "환경", value: "아이폰, iOS 27의 단축어 앱" },
            { label: "대상", value: "앱 19개 (메신저, 메일, AI 앱 등)" },
            { label: "모은 알림", value: "4,350건 (11월 16일 오전부터 23일 오전까지)" },
            { label: "남긴 것", value: "함께 만든 아침 브리핑, 무료 체험 해지 알림 단축어" },
          ]}
        />
      </Section>

      <Section heading="단축어 동작 방식" id="how">
        <Text>
          iOS 27의 단축어에는 고른 앱의 알림이 오면 실행되는 자동화가 새로 생겼습니다. 이 자동화로 알림을 파일에 쌓고, 정시마다 애플의
          클라우드 모델로 요약했습니다.
        </Text>
        <Diagram
          nodes={[
            { id: "in", label: "앱 19개의 알림" },
            { id: "check", label: "인증·결제 문구?", kind: "decision" },
            { id: "skip", label: "건너뜀", kind: "terminal" },
            { id: "save", label: "파일에 쌓기", detail: "txt 파일 두 개" },
            { id: "sum", label: "정시에 요약", detail: "애플 클라우드 모델" },
            { id: "clear", label: "대기 파일 비우기" },
            { id: "show", label: "요약을 알림으로 받기" },
          ]}
          edges={[
            { from: "in", to: "check" },
            { from: "check", to: "skip", label: "예" },
            { from: "check", to: "save", label: "아니오" },
            { from: "save", to: "sum" },
            { from: "sum", to: "clear" },
            { from: "clear", to: "show" },
          ]}
        />
        <Table
          columns={["파일", "담은 내용", "쓰임"]}
          rows={[
            ["대기.txt", "알림 전체", "요약할 글. 요약한 뒤 비움"],
            ["기록.txt", "시각과 알림의 첫 줄", "시간대 통계"],
          ]}
        />
        <Text>인증번호나 결제 문구가 든 알림은 파일에 남지 않게 건너뛰었습니다.</Text>
        <Text>
          처음에는 알림이 20개 쌓이면 요약하는 방식이었습니다. 곧 정시마다 요약하고, 버튼을 누르면 바로 요약하는 방식으로 바꿨습니다. 단축어의 시간
          자동화는 매일, 매주, 매월 단위로 반복합니다. 매시간 반복이 없어서 9시부터 23시까지 자동화를 15개 만들었습니다.
        </Text>
      </Section>

      <Section heading="실패가 쌓이는 구조" id="failure">
        <Text>
          대기.txt는 요약에 성공해야 비워집니다. 한 번 실패하면 다음 요약은 두 시간 치를 받습니다. 글이 길어질수록 다시 실패하기 쉽습니다.
        </Text>
        <Diagram
          nodes={[
            { id: "f1", label: "요약 실패" },
            { id: "f2", label: "대기.txt가 비워지지 않음" },
            { id: "f3", label: "다음에 보낼 글이 길어짐" },
          ]}
          edges={[
            { from: "f1", to: "f2" },
            { from: "f2", to: "f3" },
            { from: "f3", to: "f1", label: "길이 한도를 넘음" },
          ]}
        />
        <Text>
          11월 23일에 대기.txt는 591KB였습니다. 그날 「The request exceeded the maximum allowed length」(요청이 허용 길이를 넘음) 오류가
          났습니다. 애플 개발자 문서에는 클라우드 모델이 한 번에 다루는 양이 32K 토큰(모델이 글을 세는 단위)으로 나옵니다. 단축어에도 같은
          한도가 걸린다면 591KB는 이 양을 크게 넘습니다(추정).
        </Text>
        <FailureLab />
        <Text>
          마지막 3,000자만 보내도록 고쳤습니다. 이렇게 하면 글이 길어서 실패하는 일은 막을 수 있지만, 앞쪽 알림은 요약에서 빠집니다.
          아이폰에서 제대로 도는지 확인하기 전에 단축어를 지웠습니다.
        </Text>
        <Section heading="그 밖에 난 오류">
          <Table
            columns={["오류", "내용"]}
            rows={[
              ["대기.txt 파일을 열 수 없습니다", "아이폰이 iCloud에 있는 파일을 열지 못했습니다. 초반에 되풀이됐습니다."],
              ["애플 인텔리전스 언어 불일치", "아이폰의 언어와 Siri의 언어가 달라서 났습니다."],
            ]}
          />
        </Section>
      </Section>

      <Section heading="일주일 동안 모은 숫자" id="numbers">
        <Text>
          기록.txt에 4,350건이 남았습니다. 9시, 10시, 11시, 13시 네 시간대에 1,774건이 왔습니다. 전체의 41%입니다. 주말에는 적었습니다.
        </Text>
        <WeekLog />
        <Text>
          제목이 빈 알림은 565건(13%)이었고, 서로 다른 제목은 603개였습니다.
        </Text>
      </Section>

      <Section heading="요약이 쓸모없던 까닭" id="why">
        <Table
          columns={["문제", "겪은 일"]}
          rows={[
            ["중요한 것을 가르지 못함", "하루 수백 건을 「중요」와 「잡담」으로 나누기에는 단축어와 애플 모델로 부족했습니다."],
            ["읽을 글이 늘어남", "요약을 매시간 메모로도 저장했더니 메모가 쌓였습니다. 11월 17일에 메모 저장을 뺐습니다."],
            ["어디서 온 알림인지 모름", "기록에는 보낸 사람 이름만 남았습니다. 어느 앱, 어느 방인지 알 수 없어서 통계를 쓸 데가 없었습니다."],
          ]}
        />
      </Section>

      <Section heading="아이폰에 이미 있던 기능" id="builtin">
        <Table
          columns={["하고 싶던 일", "이미 있던 기능", "여는 곳"]}
          rows={[
            [
              "알림이 많은 앱과 시간 보기",
              "스크린 타임의 알림 리포트",
              <a href="https://support.apple.com/ko-kr/guide/iphone/iphbfa595995/ios">설정 &gt; 스크린 타임 &gt; 일일 평균에서 아래로 내리기</a>,
            ],
            [
              "단체방 알림 줄이기",
              "카카오톡의 채팅방별 알림 끄기. 조용한 채팅방에 넣으면 그 방의 알림이 자동으로 꺼짐",
              <a href="https://cs.kakao.com/helps_html/1073209540">카카오 고객센터 안내</a>,
            ],
            [
              "정한 시각에 모아 받기",
              "시간 지정 요약. 고른 앱의 알림을 정한 시각에 한꺼번에 받음",
              <a href="https://support.apple.com/ko-kr/guide/iphone/iph7c3d96bab/ios">설정 &gt; 알림 &gt; 시간 지정 요약</a>,
            ],
            [
              "길거나 쌓인 알림을 짧게 보기",
              "알림 요약 (애플 인텔리전스를 쓸 수 있는 아이폰)",
              <a href="https://support.apple.com/ko-kr/guide/iphone/iph1fbe7d2b9/ios">설정 &gt; 알림 &gt; 알림 요약</a>,
            ],
          ]}
        />
        <Text>
          앞의 두 가지는 단축어를 지우면서 적어 둔 것입니다. 뒤의 두 가지는 이 글을 쓰면서 애플 안내에서 찾았습니다. 알림을 모아서 받고
          싶다면 단축어를 만들기 전에 시간 지정 요약부터 켜 보십시오.
        </Text>
      </Section>

      <Section heading="다시 만든다면" id="next">
        <Steps
          steps={[
            { title: "이 데이터로 무엇을 정할지 먼저 적습니다", detail: "예를 들어 「알림을 끌 방 세 개 고르기」처럼 끝이 있는 일을 정합니다(예시)." },
            { title: "출처를 함께 남깁니다", detail: "앱과 방 이름이 없으면 통계를 쓸 곳이 없습니다." },
            { title: "이미 있는 기능부터 확인합니다", detail: "스크린 타임과 채팅방별 알림 끄기로 되는 일이면 만들지 않습니다." },
            { title: "실패해도 다음 요약이 길어지지 않게 합니다", detail: "처음부터 한 번에 보낼 길이에 상한을 둡니다." },
          ]}
        />
      </Section>

      <Section heading="알아 둘 점" id="notes">
        <Table
          columns={["항목", "내용"]}
          rows={[
            ["한 사람의 기록", "한 사람이 일주일 동안 모은 숫자입니다. 알림의 양과 시간대는 사람마다 다릅니다."],
            ["알림 내용", "알림에는 다른 사람의 이름과 메시지가 들어 있습니다. 이 단축어는 그 내용을 iCloud의 파일에 쌓고 애플의 서버 모델에 보냈습니다. 따라 만들기 전에 이 점을 먼저 따져 봐야 합니다."],
            ["지울 때", "단축어 두 개를 지우니 붙어 있던 자동화도 함께 사라졌습니다. 자동화가 17개에서 1개로 줄었습니다. 파일은 따로 지우지 않으면 iCloud에 남습니다."],
            ["긴 메시지", "알림에 뜬 글만 모입니다. 긴 메시지는 알림에서 잘린 데까지만 쌓입니다."],
            ["되돌리기", "지우기 전에 단축어를 파일로 내보내 두면 나중에 다시 가져올 수 있습니다."],
          ]}
        />
      </Section>

      <Section heading="출처" id="sources">
        <Text>외부 정보는 2026-12-25에 확인했습니다.</Text>
        <Table
          columns={["내용", "출처"]}
          rows={[
            ["알림이 오면 실행되는 자동화 (iOS 27)", <a href="https://developer.apple.com/videos/play/wwdc2026/310">Apple Developer, What’s new in Shortcuts (WWDC26)</a>],
            ["시간 자동화의 반복 간격", <a href="https://support.apple.com/ko-kr/guide/shortcuts/apd932ff833f/ios">Apple 지원, 단축어 앱의 이벤트 트리거</a>],
            ["단축어에서 쓰는 애플 클라우드 모델", <a href="https://support.apple.com/ko-kr/121115">Apple 지원, 차세대 Apple Intelligence 시작하기</a>],
            ["클라우드 모델의 32K 토큰", <a href="https://developer.apple.com/documentation/foundationmodels/detecting-available-apple-foundation-models">Apple Developer, Apple Foundation Models</a>],
          ]}
        />
        <Text>
          함께 읽기: <a href="/posts/old-tablet-bus-board/">안 쓰는 태블릿으로 버스·지하철 도착 화면 만들기</a>
        </Text>
      </Section>
    </Page>
  );
}
