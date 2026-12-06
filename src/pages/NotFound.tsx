import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60dvh] w-full max-w-[560px] flex-col items-center justify-center px-5 text-center">
      <p className="text-[42px]">🔮</p>
      <h1 className="mt-4 text-[24px] font-black tracking-tight text-cream">
        이 주소에서는 미래가 안 보여요
      </h1>
      <p className="mt-2 text-[12.5px] text-mist">
        페이지가 없거나 링크가 잘렸어요. 30초면 다시 만날 수 있어요.
      </p>
      <Link to="/start" className="btn-primary mt-6">
        미래의 나 만나기
      </Link>
      <Link to="/" className="mt-3 text-[12px] font-bold text-cream/45 hover:text-cream">
        홈으로 돌아가기
      </Link>
    </div>
  )
}
