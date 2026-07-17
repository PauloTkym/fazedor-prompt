import { useEffect, useRef } from 'react'
import { Header } from './StartScreen'

export default function WizardScreen({
  question,
  step,
  answer,
  fieldError,
  shortWarning,
  onAnswerChange,
  onBack,
  onContinue,
  onConfirmShort,
  onDetailShort,
  onShowHistory,
}) {
  const questionNumber = step + 1
  const confirmShortRef = useRef(null)
  const answerRef = useRef(null)

  useEffect(() => {
    if (shortWarning) confirmShortRef.current?.focus()
  }, [shortWarning])

  function handleDetailShort() {
    onDetailShort()
    answerRef.current?.focus()
  }

  return (
    <div className="app-shell">
      <Header showHistory onShowHistory={onShowHistory} />
      <main className="content wizard-screen">
        <div
          className="progress-track"
          role="progressbar"
          aria-label="Progresso das perguntas"
          aria-valuemin="1"
          aria-valuemax="8"
          aria-valuenow={questionNumber}
        >
          <span className="progress-value" style={{ width: `${(questionNumber / 8) * 100}%` }} />
        </div>
        <p className="question-count">Pergunta {questionNumber} de 8</p>
        <h1>{question.heading}</h1>
        <h2>{question.title}</h2>
        <p>{question.help}</p>
        <label className="visually-hidden" htmlFor="answer">Sua resposta</label>
        <textarea
          id="answer"
          ref={answerRef}
          value={answer}
          onChange={(event) => onAnswerChange(event.target.value)}
          rows={7}
          aria-invalid={fieldError ? 'true' : undefined}
          aria-describedby={fieldError ? 'answer-example answer-error' : 'answer-example'}
        />
        <p id="answer-example" className="example">{question.example}</p>
        {fieldError ? <p id="answer-error" role="alert" className="field-feedback error">{fieldError}</p> : null}
        {shortWarning ? (
          <div className="short-warning" role="alert" aria-live="assertive" aria-atomic="true">
            <p>Sua resposta está curta. Quer detalhar um pouco mais?</p>
            <div className="warning-actions">
              <button onClick={handleDetailShort}>Quero detalhar</button>
              <button ref={confirmShortRef} className="primary-button" onClick={onConfirmShort}>
                Continuar mesmo assim
              </button>
            </div>
          </div>
        ) : null}
        <div className="wizard-actions">
          <button onClick={onBack}>Voltar</button>
          <button className="primary-button" onClick={onContinue}>Continuar</button>
        </div>
        <p className="draft-note">Rascunho salvo neste navegador</p>
      </main>
    </div>
  )
}
