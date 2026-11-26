import { Avatar } from '../components/Avatar'

/** 📶 Sem internet e ainda sem dados guardados neste celular */
export function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="center-screen">
      <div className="duo">
        <Avatar who="anna" size={84} mood="sono" />
        <Avatar who="vini" size={84} mood="sono" />
      </div>
      <h1 className="brand">Sem internet 📶</h1>
      <p className="muted">
        Este celular ainda não guardou os dados pra usar offline. Abra o app <b>uma vez com internet</b>; depois dá pra marcar a leitura até no modo avião ✈️
      </p>
      <button className="btn primary" onClick={onRetry}>Tentar de novo</button>
    </div>
  )
}
