import Line from './Line'

// Duas versões do logo: 'bolota' (o ícone ao lado do nome) ou 'plantinha' ("O" verde e a plantinha no lugar do "i")
const STYLE: 'bolota' | 'plantinha' = 'plantinha'

export default function Brand({ size = 34 }: { size?: number }) {
  if (STYLE === 'bolota') return <><img className="brand-icon" src="/icones/bolota.webp" width={size} height={size} alt="" draggable={false} />Organize</>
  return <span className="brand-word" role="img" aria-label="Organize"><em>O</em>rgan<Line name="broto" size={24} />ze</span>
}
