'use client';

import React, { useState, useRef, useEffect } from 'react';
import styles from './JarvisWidget.module.css';
import { Mic, Send, Command } from 'lucide-react';
import { SpeechService } from '../lib/speech';
import { executeCommand } from '../lib/commandExecutor';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  intent?: string;
}

export default function JarvisWidget() {
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: 'Online and ready. How may I assist you?' }
  ]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  
  const chatAreaRef = useRef<HTMLDivElement>(null);
  const speechServiceRef = useRef<SpeechService | null>(null);

  // Initialize Speech Service
  useEffect(() => {
    speechServiceRef.current = new SpeechService(
      (text) => {
        // onResult
        setInputText(text);
        if (text.trim()) {
           handleSendWithText(text);
        }
      },
      () => {
        // onEnd
        setIsListening(false);
      }
    );
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const toggleMic = () => {
    if (isListening) {
      speechServiceRef.current?.stop();
      setIsListening(false);
    } else {
      speechServiceRef.current?.start();
      setIsListening(true);
    }
  };

  const processResponse = async (chatHistory: Message[]) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ messages: chatHistory })
      });

      const data = await response.json();
      
      let finalContent = data.content;
      let intentBadge = '';

      if (data.intent) {
        // Execute the physical action on the frontend
        const actionResult = executeCommand(data.intent.name, data.intent.args);
        finalContent = finalContent || actionResult;
        intentBadge = `${data.intent.name}()`;
      }

      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'assistant', 
        content: finalContent,
        intent: intentBadge || undefined
      }]);

      // Talk back using TTS
      SpeechService.speak(finalContent);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { 
        id: Date.now().toString(), 
        role: 'assistant', 
        content: 'I encountered an error connecting to the neural network.' 
      }]);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSend = () => {
    handleSendWithText(inputText);
  };

  const handleSendWithText = (text: string) => {
    if (!text.trim()) return;
    
    // Stop recording if speaking
    if (isListening) {
        speechServiceRef.current?.stop();
        setIsListening(false);
    }

    const newMessage: Message = { id: Date.now().toString(), role: 'user', content: text.trim() };
    const newHistory = [...messages, newMessage];
    
    setMessages(newHistory);
    setInputText('');
    
    processResponse(newHistory);
  };

  return (
    <div className={styles.widgetContainer}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.title}>
          <div className={`${styles.orb} ${isProcessing ? styles.processing : ''}`} />
          J.A.R.V.I.S.
        </div>
        <Command size={20} style={{ opacity: 0.5 }} />
      </div>

      {/* Chat Area */}
      <div className={styles.chatArea} ref={chatAreaRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`${styles.message} ${msg.role === 'user' ? styles.userMessage : styles.assistantMessage}`}>
            {msg.content}
            {msg.intent && (
              <div className={styles.intentBadge}>
                {msg.intent}
              </div>
            )}
          </div>
        ))}
        {isProcessing && (
          <div className={`${styles.message} ${styles.assistantMessage}`} style={{ opacity: 0.7 }}>
            ...
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className={styles.inputArea}>
        <button 
          onClick={toggleMic}
          className={`${styles.button} ${styles.micButton} ${isListening ? styles.listening : ''}`}
          title="Toggle microphone"
        >
          <Mic size={20} />
        </button>
        <input 
          type="text" 
          className={styles.input} 
          placeholder="Give an instruction..." 
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        />
        <button className={styles.button} onClick={handleSend} title="Send message">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}
