import { CONTACT_EMAIL } from '../lib/constants'

export default function Terms() {
  return (
    <div className="mx-auto w-full max-w-[760px] px-5 pb-16 pt-10">
      <p className="label-xs">TERMS</p>
      <h1 className="mt-2 text-[28px] font-black tracking-[-0.04em] text-cream">이용약관</h1>
      <p className="mt-2 text-[12px] text-dim">시행일: 2026년 12월 6일</p>

      <div className="mt-7 space-y-7 text-[12.5px] leading-relaxed text-cream/65">
        <section>
          <h2 className="text-[15px] font-black text-cream">1. 서비스의 성격</h2>
          <p className="mt-2">
            2030 미래의 나 시뮬레이터(이하 “서비스”)는 공개된 통계와 단순화된 가정으로 미래의
            순자산·현금흐름·직무 변화를 계산해 보여주는 무료 정보 제공 도구입니다. 서비스의 결과는
            재무·투자·세무·법률 조언이 아니며, 특정 금융상품이나 투자를 권유하지 않습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">2. 결과의 한계</h2>
          <p className="mt-2">
            결과는 실제 개인의 소득·자산·고용을 예측하거나 보장하지 않습니다. 세금은 근사치로
            반영했고, 결혼·주거·출산·질병·상속 같은 생애 사건은 계산에 넣지 않았습니다. 중요한
            재무 결정은 공인 전문가와 상담하시기 바랍니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">3. 이용자의 의무</h2>
          <p className="mt-2">
            이용자는 서비스를 불법적인 목적으로 이용하거나, 서비스의 정상 운영을 방해하거나,
            결과를 마치 공인된 예측·투자 자문인 것처럼 제3자에게 제시해서는 안 됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">4. 책임의 제한</h2>
          <p className="mt-2">
            서비스는 무료로 제공되며, 운영자는 서비스 이용 또는 결과에 기반한 결정으로 발생한
            손해에 대해 법령이 허용하는 범위에서 책임을 지지 않습니다. 서비스는 사전 고지 없이
            내용이 바뀌거나 중단될 수 있습니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">5. 지식재산권</h2>
          <p className="mt-2">
            서비스의 화면·문구·계산 모델에 대한 권리는 운영자에게 있습니다. 다만 이용자가 생성한
            결과 카드 이미지를 개인적인 용도로 저장·공유하는 것은 자유롭게 허용됩니다.
          </p>
        </section>

        <section>
          <h2 className="text-[15px] font-black text-cream">6. 준거법 및 문의</h2>
          <p className="mt-2">
            본 약관은 대한민국 법령에 따릅니다. 문의:{' '}
            <a className="text-cyan/80 hover:text-cyan" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </div>
    </div>
  )
}
