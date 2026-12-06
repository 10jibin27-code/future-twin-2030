import { CONTACT_EMAIL } from '../lib/constants'

export default function Privacy() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">PRIVACY</p>
      <h1 className="mt-2 text-[28px] font-black tracking-[-0.04em] text-cream">
        개인정보처리방침
      </h1>
      <p className="mt-2 text-[12px] text-dim">시행일: 2026년 12월 6일</p>

      <div className="mt-7 space-y-7 text-[12.5px] leading-relaxed text-cream/65">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 수집하는 개인정보</h2>
          <p className="mt-2">
            2030 미래의 나 시뮬레이터는 회원가입이 없고, 이름·연락처·주민등록번호·계좌번호 같은
            개인을 식별할 수 있는 정보를 수집하지 않습니다. 시뮬레이션에 입력하는 나이·직군·월
            실수령액·저축액·순자산·AI 활용도·사이드 프로젝트·가치관은 모두 이용자의 브라우저
            안에서만 계산에 쓰이며 서버로 전송되거나 저장되지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 공유 링크에 담기는 정보</h2>
          <p className="mt-2">
            결과 화면의 링크에는 결과를 다시 계산하기 위한 구간 값(나이, 직군 코드, 월 실수령액
            구간, 저축 구간, 순자산 구간, AI 활용도, 사이드 단계, 가치관)만 주소에 담깁니다.
            이름이나 연락처는 담기지 않으며, 링크를 공유하면 그 값도 함께 보입니다. 원하지 않으면
            링크를 공유하지 않으면 됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 쿠키와 광고</h2>
          <p className="mt-2">
            본 웹앱은 Google AdSense를 통해 광고를 게재할 수 있습니다. Google 및 제3자 광고
            사업자는 쿠키를 사용해 이용자의 이전 방문 기록에 기반한 광고를 제공할 수 있습니다.
            Google의 광고 쿠키 사용에 대한 자세한 내용과 거부 방법은 Google 광고 설정
            (adssettings.google.com)에서 확인할 수 있습니다. 이용자가 브라우저에서 쿠키를
            차단해도 시뮬레이션 기능은 정상 동작합니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 접속 기록</h2>
          <p className="mt-2">
            정적 호스팅 사업자(Vercel 등)와 웹 분석 도구가 서비스 운영·보안을 위해 IP 주소,
            브라우저 정보, 접속 시각 등 일반적인 접속 기록을 처리할 수 있습니다. 이 기록은
            개인을 식별하는 데 사용하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 보관 및 파기</h2>
          <p className="mt-2">
            서비스가 직접 보관하는 개인정보가 없으므로 별도의 보관 기간과 파기 절차가 없습니다.
            브라우저에 남는 값은 이용자가 브라우저 데이터를 삭제하면 즉시 사라집니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 이용자의 권리</h2>
          <p className="mt-2">
            이용자는 언제든지 브라우저 설정에서 쿠키를 삭제·차단할 수 있고, 서비스 이용을
            중단할 수 있습니다. 개인정보와 관련한 문의는 아래 연락처로 보내 주시면 성실히
            답변하겠습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">7. 문의처</h2>
          <p className="mt-2">
            운영: 트렌드토픽허브 · 이메일:{' '}
            <a className="text-cyan/80 hover:text-cyan" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">8. 고지 의무</h2>
          <p className="mt-2">
            본 방침이 변경되는 경우 이 페이지에 변경 내용과 시행일을 게시합니다. 중요한 변경이
            있으면 시행일 7일 전부터 알립니다.
          </p>
        </section>
      </div>
    </div>
  )
}
