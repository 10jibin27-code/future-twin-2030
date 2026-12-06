import { useEffect } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { CONTACT_EMAIL, SITE_NAME, SITE_TAGLINE } from '../lib/constants'

function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-void/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1080px] items-center justify-between px-5 py-3.5">
        <Link to="/" className="flex items-center gap-2.5" aria-label={`${SITE_NAME} 홈`}>
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.06] text-[17px]">
            🔮
          </span>
          <span className="leading-tight">
            <span className="block text-[14px] font-black tracking-tight text-cream">
              2030 미래의 나
            </span>
            <span className="hidden text-[10px] font-bold tracking-[0.12em] text-dim sm:block">
              FUTURE TWIN
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1.5">
          <Link
            to="/about"
            className="hidden rounded-full px-3.5 py-2 text-[12.5px] font-bold text-cream/60 transition hover:text-cream sm:block"
          >
            소개
          </Link>
          <Link
            to="/privacy"
            className="hidden rounded-full px-3.5 py-2 text-[12.5px] font-bold text-cream/60 transition hover:text-cream sm:block"
          >
            개인정보
          </Link>
          <Link
            to="/start"
            className="rounded-full border border-cyan/30 bg-cyan/10 px-4 py-2 text-[12.5px] font-black text-cyan transition hover:bg-cyan/15"
          >
            시작하기
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="mt-14 border-t border-white/[0.07] px-5 pb-10 pt-9">
      <div className="mx-auto w-full max-w-[1080px]">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.05] text-[15px]">
                🔮
              </span>
              <div>
                <p className="text-[13px] font-black text-cream">{SITE_NAME}</p>
                <p className="text-[11px] text-dim">{SITE_TAGLINE}</p>
              </div>
            </div>
            <nav className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-cream/55">
              <Link className="hover:text-cyan" to="/about">
                서비스 소개
              </Link>
              <Link className="hover:text-cyan" to="/privacy">
                개인정보처리방침
              </Link>
              <Link className="hover:text-cyan" to="/terms">
                이용약관
              </Link>
              <a className="hover:text-cyan" href={`mailto:${CONTACT_EMAIL}`}>
                문의 {CONTACT_EMAIL}
              </a>
              <a
                className="hover:text-cyan"
                href="https://hub.trendtopichub.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                무료 웹앱 전체 ↗
              </a>
            </nav>
          </div>
          <p className="max-w-[420px] text-[11px] leading-relaxed text-cream/30">
            이 서비스는 재무·투자·세무·법률 조언이 아닙니다. 한국은행·고용노동부·국가데이터처
            등의 공개 통계와 연구를 참고한 단순화된 가정으로 계산한 시뮬레이션이며, 실제
            소득·자산·고용을 예측하거나 보장하지 않습니다. 입력값은 서버로 전송되지 않습니다.
          </p>
        </div>
        <p className="mt-6 text-[11px] text-cream/25">
          © {new Date().getFullYear()} 트렌드토픽허브 · {SITE_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="relative z-10 flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
