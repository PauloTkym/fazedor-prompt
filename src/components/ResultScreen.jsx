import { Header } from './StartScreen'
import { CopyIcon } from './Icons'

export default function ResultScreen({
  prompt,
  promptRef,
  copyState,
  historyAvailable,
  onPromptChange,
  onCopy,
  onSave,
  onEdit,
  onReset,
  onShowHistory,
}) {
  return (
    <div className="app-shell">
      <Header showHistory={historyAvailable} onShowHistory={onShowHistory} />
      <main className="content result-screen">
        <h1>Seu prompt está pronto</h1>
        <label htmlFor="final-prompt">Prompt final</label>
        <textarea
          id="final-prompt"
          ref={promptRef}
          value={prompt}
          onChange={(event) => onPromptChange(event.target.value)}
          rows={18}
        />
        <div className="result-actions">
          <button className="primary-button" onClick={onCopy}>
            <CopyIcon />
            Copiar prompt
          </button>
          <button onClick={onSave}>Salvar no histórico</button>
          <button onClick={onEdit}>Editar respostas</button>
          <button onClick={onReset}>Criar outro prompt</button>
        </div>
        {copyState ? <p role="status" className="field-feedback">{copyState}</p> : null}
      </main>
    </div>
  )
}
