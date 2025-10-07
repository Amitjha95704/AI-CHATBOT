

// import React, { useState, useEffect, useRef } from 'react';
// import axios from 'axios';
// import './App.css';

// // SVG Send Icon Component
// const SendIcon = () => (
//   <svg viewBox="0 0 24 24" fill="currentColor">
//     <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
//   </svg>
// );

// // Bot "Typing" Indicator Component
// const TypingIndicator = () => (
//   <div className="message bot">
//     <div className="typing-indicator">
//       <span></span>
//       <span></span>
//       <span></span>
//     </div>
//   </div>
// );


// function App() {
//   const [messages, setMessages] = useState([
//     { sender: 'bot', text: 'Hello! How can I help you today?' } // Initial message
//   ]);
//   const [input, setInput] = useState('');
//   const [isLoading, setIsLoading] = useState(false);
//   const messagesEndRef = useRef(null);

//   const scrollToBottom = () => {
//     messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   };

//   useEffect(() => {
//     scrollToBottom();
//   }, [messages, isLoading]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!input.trim() || isLoading) return;

//     const userMessage = { sender: 'user', text: input };
//     setMessages((prevMessages) => [...prevMessages, userMessage]);
//     setInput('');
//     setIsLoading(true);

//     try {
//       // API call to your Spring Boot backend
//       const response = await axios.post('http://localhost:8080/api/chat', { prompt: input });
      
//       const botMessage = { sender: 'bot', text: response.data };
//       setMessages((prevMessages) => [...prevMessages, botMessage]);

//     } catch (error) {
//       console.error('Error fetching response:', error);
//       const errorMessage = { sender: 'bot', text: 'Oops! Something went wrong. Please try again.' };
//       setMessages((prevMessages) => [...prevMessages, errorMessage]);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="App">
//       <header className="app-header">
//         <h1>AI Chatbot</h1>
//         <p>Modern UI with Spring Boot & React</p>
//       </header>
//       <div className="chat-window">
//         <div className="messages-area">
//           {messages.map((msg, index) => (
//             <div key={index} className={`message ${msg.sender}`}>
//               <p>{msg.text}</p>
//             </div>
//           ))}
//           {isLoading && <TypingIndicator />}
//           <div ref={messagesEndRef} />
//         </div>
//         <form onSubmit={handleSubmit} className="input-area">
//           <input
//             type="text"
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder="Ask Gemini anything..."
//             disabled={isLoading}
//           />
//           <button type="submit" disabled={!input.trim() || isLoading}>
//             <SendIcon />
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// }

// export default App;

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid'; // Make sure you have installed uuid: npm install uuid
import HistorySidebar from './HistorySidebar';
import './App.css';

// SVG Send Icon Component
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
  </svg>
);

// Bot "Typing" Indicator Component
const TypingIndicator = () => (
  <div className="message bot">
    <div className="typing-indicator">
      <span></span>
      <span></span>
      <span></span>
    </div>
  </div>
);

function App() {
  const [currentChatId, setCurrentChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Start a new chat when the app loads for the first time
  useEffect(() => {
    handleNewChat();
  }, []);

  // Function to scroll to the bottom of the messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Scroll to bottom whenever messages or loading status change
  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Function to start a new chat session
  const handleNewChat = () => {
    const newId = uuidv4();
    setCurrentChatId(newId);
    setMessages([{ sender: 'bot', text: 'Hello! How can I help you today?' }]);
  };

  // Function to load a chat from history
  const handleHistoryClick = (id) => {
    const chat = history.find(h => h.id === id);
    if (chat) {
      setCurrentChatId(chat.id);
      setMessages(chat.messages);
    }
  };

  // Function to handle form submission (sending a message)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { sender: 'user', text: input };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:8080/api/chat', { prompt: input });
      const botMessage = { sender: 'bot', text: response.data };
      const updatedMessages = [...newMessages, botMessage];
      setMessages(updatedMessages);

      // Update history
      const existingHistoryIndex = history.findIndex(h => h.id === currentChatId);
      if (existingHistoryIndex > -1) {
        // Update an existing chat in the history
        const updatedHistory = [...history];
        updatedHistory[existingHistoryIndex].messages = updatedMessages;
        setHistory(updatedHistory);
      } else {
        // Add a new chat to the history
        const newHistoryItem = {
          id: currentChatId,
          title: input.substring(0, 30) + (input.length > 30 ? '...' : ''), // Use first message as title
          messages: updatedMessages,
        };
        setHistory([newHistoryItem, ...history]);
      }

    } catch (error) {
      console.error('Error fetching response:', error);
      const errorMessage = { sender: 'bot', text: 'Oops! Something went wrong. Please try again.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <HistorySidebar history={history} onHistoryClick={handleHistoryClick} onNewChat={handleNewChat} />
      <div className="main-content">
        <header className="app-header">
          <h1>Gemini AI Chat</h1>
          <p>Modern UI with Spring Boot & React</p>
        </header>
        <div className="chat-window">
          <div className="messages-area">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.sender}`}>
                <p>{msg.text}</p>
              </div>
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="input-area">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Gemini anything..."
              disabled={isLoading}
            />
            <button type="submit" disabled={!input.trim() || isLoading}>
              <SendIcon />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default App;