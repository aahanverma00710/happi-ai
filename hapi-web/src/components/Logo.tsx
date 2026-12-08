export function LogoMark({ size = 28 }: { size?: number }) {
  return <span aria-hidden="true" className="bg-logo inline-block shrink-0 rounded-full" style={{ width: size, height: size }} />
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2" aria-label="hapi">
      <LogoMark size={size} />
      <span aria-hidden="true" className="text-xl font-extrabold tracking-tight text-ink">
        hapi
      </span>
    </span>
  )
}
