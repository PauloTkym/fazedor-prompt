import { useEffect, useRef, useState } from 'react'
import { QUESTIONS } from './domain/questions'
import { buildPrompt, isBlank, isShort } from './domain/prompt'
import {
  clearDraft,
  clearHistory,
  deletePrompt,
  loadDraft,
  loadHistory,
  saveDraft,
  savePrompt,
} from './storage/history'
import HistoryScreen from './components/HistoryScreen'
import ResultScreen from './components/ResultScreen'
import StartScreen from './components/StartScreen'
import WizardScreen from './components/WizardScreen'

export default function App({
  storage = window.localStorage,
  clipboard = navigator.clipboard,
  idFactory = () => crypto.randomUUID(),
  now = () => new Date().toISOString(),
  confirmAction = window.confirm,
}) {
  const [draft] = useState(() => loadDraft(storage))
  const [view, setView] = useState(() => (draft ? 'wizard' : 'start'))
  const [previousView, setPreviousView] = useState('start')
  const [initialIdea, setInitialIdea] = useState(() => draft?.initialIdea ?? '')
  const [answers, setAnswers] = useState(() => draft?.answers ?? {})
  const [step, setStep] = useState(() => draft?.step ?? 0)
  const [prompt, setPrompt] = useState('')
  const [history, setHistory] = useState(() => loadHistory(storage))
  const [fieldError, setFieldError] = useState('')
  const [shortWarning, setShortWarning] = useState(false)
  const [copyState, setCopyState] = useState('')
  const [savedRecordId, setSavedRecordId] = useState(null)
  const promptRef = useRef(null)
  const focusPromptAfterRender = useRef(false)

  useEffect(() => {
    if (view !== 'result' || !focusPromptAfterRender.current) return
    focusPromptAfterRender.current = false
    promptRef.current?.focus()
    promptRef.current?.select()
  }, [view, prompt])

  const currentQuestion = QUESTIONS[step]
  const currentAnswer = answers[currentQuestion?.id] ?? ''

  function persistDraft(nextAnswers, nextStep = step) {
    saveDraft({ initialIdea, answers: nextAnswers, step: nextStep }, storage)
  }

  function startWizard() {
    if (isBlank(initialIdea)) {
      setFieldError('Escreva sua ideia antes de começar.')
      return
    }

    const nextAnswers = {}
    setAnswers(nextAnswers)
    setStep(0)
    setFieldError('')
    setShortWarning(false)
    setSavedRecordId(null)
    saveDraft({ initialIdea, answers: nextAnswers, step: 0 }, storage)
    setView('wizard')
  }

  function updateAnswer(value) {
    const nextAnswers = { ...answers, [currentQuestion.id]: value }
    setAnswers(nextAnswers)
    setFieldError('')
    setShortWarning(false)
    persistDraft(nextAnswers)
  }

  function advance(nextAnswers = answers) {
    setFieldError('')
    setShortWarning(false)
    if (step === QUESTIONS.length - 1) {
      finishWizard(nextAnswers)
      return
    }

    const nextStep = step + 1
    setStep(nextStep)
    persistDraft(nextAnswers, nextStep)
  }

  function submitAnswer() {
    if (isBlank(currentAnswer)) {
      setFieldError('Escreva uma resposta antes de continuar.')
      return
    }
    if (isShort(currentAnswer)) {
      setShortWarning(true)
      return
    }
    advance()
  }

  function confirmShortAnswer() {
    advance()
  }

  function goBack() {
    setFieldError('')
    setShortWarning(false)
    if (step === 0) {
      setView('start')
      return
    }
    const nextStep = step - 1
    setStep(nextStep)
    persistDraft(answers, nextStep)
  }

  function finishWizard(finalAnswers = answers) {
    setPrompt(buildPrompt(initialIdea, finalAnswers))
    setCopyState('')
    clearDraft(storage)
    setView('result')
  }

  async function copyText(text, fallbackToPrompt = false) {
    try {
      await clipboard.writeText(text)
      setCopyState('Prompt copiado.')
    } catch {
      if (fallbackToPrompt) {
        promptRef.current?.focus()
        promptRef.current?.select()
      }
      setCopyState(
        fallbackToPrompt
          ? 'Não foi possível copiar automaticamente. Use Ctrl+C.'
          : 'Não foi possível copiar automaticamente. Abra o prompt e tente novamente.',
      )
    }
  }

  function saveCurrentPrompt() {
    const id = savedRecordId ?? idFactory()
    const idea = initialIdea.trim()
    const record = {
      id,
      createdAt: now(),
      initialIdea: idea,
      answers,
      prompt,
      title: idea.length > 48 ? `${idea.slice(0, 48)}…` : idea,
    }
    setHistory(savePrompt(record, storage))
    setSavedRecordId(id)
    setCopyState('Prompt salvo no histórico.')
  }

  function showHistory() {
    setPreviousView(view)
    setCopyState('')
    setView('history')
  }

  function openRecord(record) {
    setInitialIdea(record.initialIdea)
    setAnswers(record.answers)
    setPrompt(record.prompt)
    setSavedRecordId(record.id)
    setCopyState('')
    setView('result')
  }

  async function copyHistoryRecord(record) {
    try {
      await clipboard.writeText(record.prompt)
      setCopyState('Prompt copiado.')
    } catch {
      setInitialIdea(record.initialIdea)
      setAnswers(record.answers)
      setPrompt(record.prompt)
      setSavedRecordId(record.id)
      focusPromptAfterRender.current = true
      setCopyState('Não foi possível copiar automaticamente. Use Ctrl+C.')
      setView('result')
    }
  }

  function removeRecord(id) {
    if (!confirmAction('Excluir este prompt?')) return
    setHistory(deletePrompt(id, storage))
  }

  function clearAllHistory() {
    if (!confirmAction('Excluir todo o histórico?')) return
    clearHistory(storage)
    setHistory([])
  }

  function resetJourney() {
    clearDraft(storage)
    setInitialIdea('')
    setAnswers({})
    setStep(0)
    setPrompt('')
    setFieldError('')
    setShortWarning(false)
    setCopyState('')
    setSavedRecordId(null)
    setView('start')
  }

  function editAnswers() {
    setStep(0)
    setFieldError('')
    setShortWarning(false)
    saveDraft({ initialIdea, answers, step: 0 }, storage)
    setView('wizard')
  }

  if (view === 'wizard') {
    return (
      <WizardScreen
        question={currentQuestion}
        step={step}
        answer={currentAnswer}
        fieldError={fieldError}
        shortWarning={shortWarning}
        onAnswerChange={updateAnswer}
        onBack={goBack}
        onContinue={submitAnswer}
        onConfirmShort={confirmShortAnswer}
        onDetailShort={() => setShortWarning(false)}
        onShowHistory={showHistory}
      />
    )
  }

  if (view === 'result') {
    return (
      <ResultScreen
        prompt={prompt}
        promptRef={promptRef}
        copyState={copyState}
        historyAvailable={history.length > 0}
        onPromptChange={setPrompt}
        onCopy={() => copyText(prompt, true)}
        onSave={saveCurrentPrompt}
        onEdit={editAnswers}
        onReset={resetJourney}
        onShowHistory={showHistory}
      />
    )
  }

  if (view === 'history') {
    return (
      <HistoryScreen
        history={history}
        copyState={copyState}
        onBack={() => setView(previousView === 'history' ? 'start' : previousView)}
        onOpen={openRecord}
        onCopy={copyHistoryRecord}
        onRemove={removeRecord}
        onClear={clearAllHistory}
      />
    )
  }

  return (
    <StartScreen
      initialIdea={initialIdea}
      fieldError={fieldError}
      historyAvailable={history.length > 0}
      onIdeaChange={(value) => {
        setInitialIdea(value)
        setFieldError('')
      }}
      onStart={startWizard}
      onShowHistory={showHistory}
    />
  )
}
