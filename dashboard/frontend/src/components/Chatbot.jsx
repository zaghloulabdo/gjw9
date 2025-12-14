import { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import './Chatbot.css'

const API_URL = 'http://localhost:5000/api'

const SAMPLE_QUESTIONS = [
  "Combien d'étudiants sont dans la base ?",
  "Qui travaille actuellement ?",
  "Combien sont chômeurs ?",
  "Quelles sont les principales entreprises ?",
  "Quelle est la répartition par promo ?"
]

function Chatbot() {
  const [messages, setMessages] = useState([
    { type: 'bot', text: '👋 Bonjour ! Je suis votre assistant pour les données EMSI. Posez-moi des questions sur les étudiants, leur insertion professionnelle, les entreprises, etc.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async (text) => {
    if (!text.trim()) return

    // Add user message
    const userMessage = { type: 'user', text }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await axios.post(`${API_URL}/chat`, {
        question: text
      })
      
      const botMessage = { type: 'bot', text: response.data.answer }
      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      const errorMessage = { type: 'bot', text: 'Désolé, une erreur est survenue. Veuillez réessayer.' }
      setMessages(prev => [...prev, errorMessage])
      console.error('Error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    sendMessage(input)
  }

  const handleSampleQuestion = (question) => {
    sendMessage(question)
  }

  return (
    <div className="chatbot">
      <div className="chatbot-header">
        <h2>🤖 Chatbot Assistant</h2>
      </div>

      <div className="chatbot-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            <div className="message-bubble">
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="message bot">
            <div className="message-bubble loading">
              <span className="typing-indicator">...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="sample-questions">
        <p>Questions suggérées :</p>
        <div className="question-buttons">
          {SAMPLE_QUESTIONS.map((q, index) => (
            <button
              key={index}
              className="sample-question-btn"
              onClick={() => handleSampleQuestion(q)}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <form className="chatbot-input" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Posez votre question..."
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Envoyer
        </button>
      </form>
    </div>
  )
}

export default Chatbot

