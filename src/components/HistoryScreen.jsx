import { CopyIcon, TrashIcon } from './Icons'

function formatDate(value) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(value))
}

export default function HistoryScreen({
  history,
  copyState,
  onBack,
  onOpen,
  onCopy,
  onRemove,
  onClear,
}) {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="header-inner">
          <span className="brand">Fazedor de Prompt</span>
        </div>
      </header>
      <main className="content history-screen">
        <div className="screen-heading">
          <h1>Seus prompts</h1>
          <button onClick={onBack}>Voltar</button>
        </div>
        {history.length > 0 ? (
          <>
            <ul className="history-list">
              {history.map((record) => (
                <li key={record.id}>
                  <div>
                    <h2>{record.title}</h2>
                    <time dateTime={record.createdAt}>{formatDate(record.createdAt)}</time>
                  </div>
                  <div className="history-actions">
                    <button onClick={() => onOpen(record)}>Abrir</button>
                    <button onClick={() => onCopy(record.prompt)}>
                      <CopyIcon />
                      Copiar
                    </button>
                    <button className="danger-button" onClick={() => onRemove(record.id)}>
                      <TrashIcon />
                      Excluir
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <button onClick={onClear}>Limpar histórico</button>
          </>
        ) : (
          <p>Você ainda não salvou nenhum prompt.</p>
        )}
        {copyState ? <p role="status" className="field-feedback">{copyState}</p> : null}
      </main>
    </div>
  )
}
