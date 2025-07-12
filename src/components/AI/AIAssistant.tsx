import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bot, 
  MessageCircle, 
  Send, 
  Lightbulb, 
  PenTool, 
  Languages, 
  FileText,
  Minimize2,
  Maximize2,
  X
} from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import GlowingCard from '../UI/GlowingCard';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
}

const AIAssistant: React.FC = () => {
  const { t, language } = useLanguage();
  const { profile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Only show for admin role
  if (profile?.role !== 'admin') {
    return null;
  }

  // Initial welcome message
  React.useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcomeMessage: Message = {
        id: '1',
        type: 'bot',
        content: language === 'de' 
          ? 'Hallo Flavio! Ich bin Ihr BOKE NANO AG Assistent. Ich kann Ihnen beim Schreiben von Beschreibungen helfen, Inhalte übersetzen, Formulierungen für Feststellungen vorschlagen und Sie durch die Plattform führen.'
          : 'Hello Flavio! I\'m your BOKE NANO AG assistant. I can help you write descriptions, translate content, suggest wording for observations, and guide you through the platform.',
        timestamp: new Date(),
        suggestions: language === 'de' 
          ? ['Hilf mir beim Schreiben einer Feststellung', 'Übersetze diesen Text', 'Vorschläge für Bewertungen', 'Wie erstelle ich einen Bericht?']
          : ['Help me write an observation', 'Translate this text', 'Suggestions for evaluations', 'How do I create a report?']
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, messages.length, language]);

  const generateBotResponse = (userMessage: string): Message => {
    const lowerMessage = userMessage.toLowerCase();
    let response = '';
    let suggestions: string[] = [];

    // German responses
    if (language === 'de') {
      if (lowerMessage.includes('feststellung') || lowerMessage.includes('schreiben') || lowerMessage.includes('beobachtung')) {
        response = 'Ich kann Ihnen beim Verfassen professioneller Feststellungen helfen. Beschreiben Sie mir kurz, was Sie beobachtet haben, und ich schlage eine strukturierte Formulierung vor. Zum Beispiel: "Risse in der Wand", "Feuchtigkeitsschäden", "Unebene Oberflächen".';
        suggestions = ['Risse beschreiben', 'Feuchtigkeitsschäden', 'Oberflächenmängel', 'Installationsprobleme'];
      } else if (lowerMessage.includes('übersetzen') || lowerMessage.includes('translate')) {
        response = 'Gerne übersetze ich Ihre Texte zwischen Deutsch und Englisch. Fügen Sie einfach den Text ein, den Sie übersetzen möchten, und ich erstelle eine professionelle Übersetzung für Ihre Berichte.';
        suggestions = ['Text zum Übersetzen eingeben', 'Fachbegriffe übersetzen', 'Berichtsprache wechseln'];
      } else if (lowerMessage.includes('bewertung') || lowerMessage.includes('evaluation')) {
        response = 'Für Bewertungen empfehle ich eine strukturierte Herangehensweise: 1) Zustandsbeschreibung, 2) Schweregrad einschätzen, 3) Empfohlene Maßnahmen. Ich kann Ihnen passende Formulierungen vorschlagen.';
        suggestions = ['Schweregrad bewerten', 'Maßnahmen empfehlen', 'Prioritäten setzen'];
      } else if (lowerMessage.includes('bericht') || lowerMessage.includes('report')) {
        response = 'Für einen vollständigen Bericht: 1) Projekt auswählen, 2) Abschnitte für jeden Raum erstellen, 3) Fotos hochladen und annotieren, 4) Feststellungen und Bewertungen hinzufügen, 5) Bericht finalisieren und an Kunden senden.';
        suggestions = ['Neuen Bericht erstellen', 'Fotos annotieren', 'Abschnitte organisieren'];
      } else {
        response = 'Ich bin Ihr intelligenter Assistent für Gebäudeinspektionen. Ich kann beim Schreiben helfen, Texte übersetzen, Formulierungen vorschlagen und Sie durch die Plattform führen. Was möchten Sie tun?';
        suggestions = ['Intelligentes Schreiben', 'Text übersetzen', 'Plattform-Hilfe', 'Fachbegriffe'];
      }
    } else {
      // English responses
      if (lowerMessage.includes('observation') || lowerMessage.includes('write') || lowerMessage.includes('finding')) {
        response = 'I can help you write professional observations. Briefly describe what you observed, and I\'ll suggest a structured formulation. For example: "Cracks in wall", "Moisture damage", "Uneven surfaces".';
        suggestions = ['Describe cracks', 'Moisture damage', 'Surface defects', 'Installation issues'];
      } else if (lowerMessage.includes('translate') || lowerMessage.includes('übersetzen')) {
        response = 'I\'d be happy to translate your texts between German and English. Simply paste the text you want to translate, and I\'ll create a professional translation for your reports.';
        suggestions = ['Enter text to translate', 'Translate technical terms', 'Switch report language'];
      } else if (lowerMessage.includes('evaluation') || lowerMessage.includes('assessment')) {
        response = 'For evaluations, I recommend a structured approach: 1) Condition description, 2) Assess severity, 3) Recommended actions. I can suggest appropriate formulations.';
        suggestions = ['Assess severity', 'Recommend actions', 'Set priorities'];
      } else if (lowerMessage.includes('report') || lowerMessage.includes('bericht')) {
        response = 'For a complete report: 1) Select project, 2) Create sections for each room, 3) Upload and annotate photos, 4) Add observations and evaluations, 5) Finalize report and send to client.';
        suggestions = ['Create new report', 'Annotate photos', 'Organize sections'];
      } else {
        response = 'I\'m your intelligent assistant for building inspections. I can help with writing, translate texts, suggest formulations, and guide you through the platform. What would you like to do?';
        suggestions = ['Smart Writing', 'Translate Text', 'Platform Help', 'Technical Terms'];
      }
    }

    return {
      id: Date.now().toString(),
      type: 'bot',
      content: response,
      timestamp: new Date(),
      suggestions
    };
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate typing delay
    setTimeout(() => {
      const botResponse = generateBotResponse(inputValue);
      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* AI Assistant Toggle Button */}
      {!isOpen && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="fixed bottom-6 right-6 z-50"
          data-tour="ai-assistant"
        >
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center"
            style={{
              boxShadow: '0 4px 20px rgba(0, 60, 100, 0.4)'
            }}
          >
            <motion.div
              animate={{ 
                rotate: [0, 10, -10, 0],
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                duration: 2, 
                repeat: Infinity, 
                repeatDelay: 3 
              }}
            >
              <Bot className="h-7 w-7" />
            </motion.div>
          </motion.button>
        </motion.div>
      )}

      {/* AI Assistant Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="fixed bottom-6 right-6 z-50 w-80 sm:w-96"
          >
            <GlowingCard intensity="high">
              {/* Header */}
              <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-4 text-white rounded-t-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <motion.div
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                      className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center"
                    >
                      <Bot className="h-5 w-5" />
                    </motion.div>
                    <div>
                      <h3 className="font-semibold text-sm">
                        BOKE Assistant
                      </h3>
                      <p className="text-xs opacity-90">
                        {language === 'de' ? 'Wie kann ich helfen?' : 'How can I help?'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsMinimized(!isMinimized)}
                      className="p-1 rounded hover:bg-white/20 transition-colors"
                    >
                      {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setIsOpen(false)}
                      className="p-1 rounded hover:bg-white/20 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </motion.button>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {!isMinimized && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    {/* Messages */}
                    <div className="h-80 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-dark-800">
                      {messages.map((message) => (
                        <motion.div
                          key={message.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div className={`max-w-[80%] ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                            <div
                              className={`p-3 rounded-lg ${
                                message.type === 'user'
                                  ? 'bg-primary-500 text-white'
                                  : 'bg-white dark:bg-dark-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                              }`}
                            >
                              <p className="text-sm">{message.content}</p>
                            </div>
                            
                            {/* Suggestions */}
                            {message.suggestions && message.suggestions.length > 0 && (
                              <div className="mt-2 space-y-1">
                                {message.suggestions.map((suggestion, index) => (
                                  <motion.button
                                    key={index}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className="block w-full text-left p-2 text-xs bg-white dark:bg-dark-700 border border-gray-200 dark:border-gray-600 rounded hover:bg-primary-50 dark:hover:bg-dark-600 transition-colors"
                                  >
                                    <Lightbulb className="h-3 w-3 inline mr-1 text-primary-500" />
                                    {suggestion}
                                  </motion.button>
                                ))}
                              </div>
                            )}
                          </div>
                          
                          <div className={`flex-shrink-0 ${message.type === 'user' ? 'order-1 mr-2' : 'order-2 ml-2'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              message.type === 'user' 
                                ? 'bg-primary-500' 
                                : 'bg-gradient-to-br from-primary-400 to-primary-600'
                            }`}>
                              {message.type === 'user' ? (
                                <span className="text-xs font-bold text-white">F</span>
                              ) : (
                                <Bot className="h-3 w-3 text-white" />
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      
                      {/* Typing indicator */}
                      {isTyping && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex justify-start"
                        >
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                              <Bot className="h-3 w-3 text-white" />
                            </div>
                            <div className="bg-white dark:bg-dark-700 p-3 rounded-lg border border-gray-200 dark:border-gray-600">
                              <div className="flex space-x-1">
                                <motion.div
                                  animate={{ scale: [1, 1.2, 1] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                                  className="w-2 h-2 bg-primary-500 rounded-full"
                                />
                                <motion.div
                                  animate={{ scale: [1, 1.2, 1] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                                  className="w-2 h-2 bg-primary-500 rounded-full"
                                />
                                <motion.div
                                  animate={{ scale: [1, 1.2, 1] }}
                                  transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                                  className="w-2 h-2 bg-primary-500 rounded-full"
                                />
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </div>

                    {/* Quick Actions */}
                    <div className="px-4 py-2 bg-gray-100 dark:bg-dark-700 border-t border-gray-200 dark:border-gray-600">
                      <div className="flex space-x-2 overflow-x-auto" data-tour="ai-suggestions">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSuggestionClick(language === 'de' ? 'Hilf mir beim Schreiben' : 'Help me write')}
                          className="flex items-center space-x-1 px-3 py-1 bg-primary-500 text-white rounded-full text-xs whitespace-nowrap"
                        >
                          <PenTool className="h-3 w-3" />
                          <span>{language === 'de' ? 'Intelligentes Schreiben' : 'Smart Writing'}</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSuggestionClick(language === 'de' ? 'Übersetze diesen Text' : 'Translate this text')}
                          className="flex items-center space-x-1 px-3 py-1 bg-accent-500 text-white rounded-full text-xs whitespace-nowrap"
                        >
                          <Languages className="h-3 w-3" />
                          <span>{language === 'de' ? 'Übersetzen' : 'Translate'}</span>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleSuggestionClick(language === 'de' ? 'Wie erstelle ich einen Bericht?' : 'How do I create a report?')}
                          className="flex items-center space-x-1 px-3 py-1 bg-blue-500 text-white rounded-full text-xs whitespace-nowrap"
                        >
                          <FileText className="h-3 w-3" />
                          <span>{language === 'de' ? 'Plattform-Hilfe' : 'Platform Help'}</span>
                        </motion.button>
                      </div>
                    </div>

                    {/* Input */}
                    <div className="p-4 bg-white dark:bg-dark-800 border-t border-gray-200 dark:border-gray-700 rounded-b-lg" data-tour="ai-chat">
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyPress={handleKeyPress}
                          placeholder={language === 'de' ? 'Fragen Sie mich etwas...' : 'Ask me anything...'}
                          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent dark:bg-dark-700 dark:text-white text-sm"
                        />
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={handleSendMessage}
                          disabled={!inputValue.trim() || isTyping}
                          className="px-3 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          <Send className="h-4 w-4" />
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </GlowingCard>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;