import { HistoryIcon } from './Icons'

function Header({ showHistory, onShowHistory }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <span className="brand">Fazedor de Prompt</span>
        {showHistory ? (
          <button className="header-action" onClick={onShowHistory}>
            <HistoryIcon />
            Histórico
          </button>
        ) : null}
      </div>
    </header>
  )
}

export default function StartScreen({
  initialIdea,
  fieldError,
  historyAvailable,
  onIdeaChange,
  onStart,
  onShowHistory,
}) {
  return (
    <div className="app-shell">
      <Header showHistory={historyAvailable} onShowHistory={onShowHistory} />
      <main className="content start-screen">
        <h1>Transforme sua ideia em um prompt claro</h1>
        <p className="intro-copy">Cole seu pedido inicial. Depois, responda uma pergunta por vez.</p>
        <label htmlFor="initial-idea">Sua ideia</label>
        <textarea
          id="initial-idea"
          value={initialIdea}
          onChange={(event) => onIdeaChange(event.target.value)}
          rows={7}
          aria-invalid={fieldError ? 'true' : undefined}
          aria-describedby={fieldError ? 'initial-idea-error' : undefined}
        />
        {fieldError ? <p id="initial-idea-error" role="alert" className="field-feedback error">{fieldError}</p> : null}
        <button className="primary-button" onClick={onStart}>Começar</button>
      </main>
    </div>
  )
}

export { Header }
