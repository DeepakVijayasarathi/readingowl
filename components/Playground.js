'use client'
import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

const ROUNDS = [
  { word: 'cat', clue: '_at', image: 'cat', options: ['c', 'j', 'v'] },
  { word: 'dog', clue: '_og', image: 'dog', options: ['p', 'd', 'm'] },
  { word: 'sun', clue: '_un', image: 'sun', options: ['s', 'j', 'z'] },
  { word: 'pig', clue: '_ig', image: 'pig', options: ['t', 'p', 'n'] },
  { word: 'hat', clue: '_at', image: 'hat', options: ['v', 'h', 'z'] },
  { word: 'bus', clue: '_us', image: 'bus', options: ['b', 'd', 'g'] },
]

function speak(text, rate = .78) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = rate
  window.speechSynthesis.speak(utterance)
}

function chime(success) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return
  const ctx = new AudioCtx(), notes = success ? [523.25, 659.25, 783.99] : [220, 196]
  notes.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + index * .11
    oscillator.type = 'sine'; oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(.0001, start); gain.gain.exponentialRampToValueAtTime(.1, start + .02); gain.gain.exponentialRampToValueAtTime(.0001, start + .26)
    oscillator.connect(gain).connect(ctx.destination); oscillator.start(start); oscillator.stop(start + .28)
  })
  setTimeout(() => ctx.close(), 700)
}

function MusicButton() {
  const [playing, setPlaying] = useState(false)
  const audio = useRef(null), timer = useRef(null)
  useEffect(() => () => { clearInterval(timer.current); audio.current?.close() }, [])
  function stop() { clearInterval(timer.current); audio.current?.close(); audio.current = null; setPlaying(false) }
  function start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx(), notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]
    let step = 0; audio.current = ctx
    const play = () => {
      const oscillator = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime
      oscillator.type = 'sine'; oscillator.frequency.value = notes[step++ % notes.length]
      gain.gain.setValueAtTime(.0001, now); gain.gain.exponentialRampToValueAtTime(.025, now + .04); gain.gain.exponentialRampToValueAtTime(.0001, now + .38)
      oscillator.connect(gain).connect(ctx.destination); oscillator.start(now); oscillator.stop(now + .4)
    }
    play(); timer.current = setInterval(play, 480); setPlaying(true)
  }
  return <button className={`music-toggle ${playing ? 'on' : ''}`} aria-pressed={playing} onClick={playing ? stop : start}><span aria-hidden="true">♪</span> {playing ? 'Background music on' : 'Background music'}</button>
}

export default function Playground() {
  const [round, setRound] = useState(0), [score, setScore] = useState(0), [answer, setAnswer] = useState(null), [finished, setFinished] = useState(false)
  const item = ROUNDS[round], correct = item.word[0]
  function choose(letter) {
    if (answer) return
    setAnswer(letter)
    const isCorrect = letter === correct
    if (isCorrect) setScore(value => value + 1)
    chime(isCorrect); speak(isCorrect ? `${item.word}. Great job!` : `Try again. Listen: ${item.word}`)
  }
  function next() {
    if (round === ROUNDS.length - 1) { setFinished(true); return }
    setRound(value => value + 1); setAnswer(null)
  }
  function restart() { setRound(0); setScore(0); setAnswer(null); setFinished(false) }

  return <div className="game-centre">
    <div className="game-tools"><span><Icon name="sparkles" size={17} /> Learning game</span><MusicButton /></div>
    <div className="game-shell">
      <header className="game-head"><span>Letter &amp; sound challenge</span><div><b>Round {round + 1}/{ROUNDS.length}</b><span className="game-score"><Icon name="star" size={16} /> {score}</span></div></header>
      {finished ? <div className="game-finish"><span className="finish-star"><Icon name="star" size={44} /></span><h3>Fantastic reading!</h3><p>You scored <b>{score} out of {ROUNDS.length}</b>. You are becoming a brilliant word builder.</p><button className="btn" onClick={restart}>Play again</button></div> :
      <div className="game-stage">
        <span className="game-kicker">Letter–sound mapping</span><h3>Which letter completes the word?</h3>
        <div className="game-picture"><img src={`/images/phonics/${item.image}.webp`} alt={item.word} /><strong>{item.clue}</strong></div>
        <button className="listen-btn" onClick={() => speak(item.word)}><Icon name="speaker" size={18} /> Listen</button>
        <div className="answer-grid">{item.options.map(letter => { const state = answer ? letter === correct ? 'correct' : letter === answer ? 'wrong' : 'muted' : ''; return <button key={letter} className={state} onClick={() => choose(letter)}>{letter}</button> })}</div>
        <div className={`game-feedback ${answer === correct ? 'good' : answer ? 'bad' : ''}`} aria-live="polite">{answer === correct ? `Great! You found the first sound in ${item.word}.` : answer ? `Almost! Listen to the word again and think about its first sound.` : 'Choose one letter to complete the word.'}</div>
        {answer && <button className="btn small game-next" onClick={next}>{round === ROUNDS.length - 1 ? 'See my score' : 'Next round'} <Icon name="arrow" size={16} /></button>}
      </div>}
    </div>
  </div>
}
