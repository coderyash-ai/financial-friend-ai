import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Loader2, IndianRupee, Calculator, TrendingUp, PieChart } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import AnimatedAvatar from "./AnimatedAvatar";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { authService } from "@/firebase";

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

type Domain = 'financial-planning' | 'taxation' | 'investing' | 'risk-analysis';

const domainQuestions = {
  'financial-planning': [
    "What is my current net worth?",
    "How much should I invest in my own or my children's education?",
    "How much insurance is sufficient for me?",
    "When should I prepare for will?"
  ],
  'taxation': [
    "How can I reduce my tax bill?",
    "What kind of deductions do I qualify for?",
    "What are the current tax rates for individuals?",
    "How can I effectively reduce my income tax?"
  ],
  'investing': [
    "What's the difference between saving and investing?",
    "When should I start investing?",
    "How much should I invest each month or year?",
    "What is a mutual fund or an ETF?"
  ],
  'risk-analysis': [
    "Start my risk profiling assessment",
    "Help me understand my risk tolerance",
    "What investment strategy suits my risk profile?",
    "How do I balance risk and returns?"
  ]
};

export default function ChatBox() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Hello! I'm your AI financial friend. How can I help you with your finances today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDomain, setSelectedDomain] = useState<Domain | null>(null);
  const [typingMessageId, setTypingMessageId] = useState<number | null>(null);
  const [displayedText, setDisplayedText] = useState<string>("");
  // Get actual user information from authentication service
  const [userId] = useState(() => {
    // Try to get the actual user identifier from auth service
    const currentUserIdentifier = authService.getCurrentUserIdentifier();
    const currentUserInfo = authService.getCurrentUserInfo();
    
    if (currentUserIdentifier) {
      console.log('Using authenticated user:', currentUserIdentifier, currentUserInfo);
      return currentUserIdentifier;
    }
    
    // Fallback to random ID for unauthenticated users
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  });
  const [avatarPose, setAvatarPose] = useState<'question' | 'pointing' | 'professional'>('pointing');
  const [isTypingComplete, setIsTypingComplete] = useState(true); // Track if typing animation is complete
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Cleanup typing interval and abort controller on unmount
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);



  // Typing animation function - ChatGPT speed
  const typeMessage = (text: string, messageId: number) => {
    setTypingMessageId(messageId);
    setDisplayedText("");
    setIsTypingComplete(false); // Start typing animation
    
    let index = 0;
    const typingSpeed = 8; // milliseconds per character - much faster like ChatGPT
    
    typingIntervalRef.current = setInterval(() => {
      if (index < text.length) {
        setDisplayedText(text.slice(0, index + 1));
        index++;
      } else {
        clearInterval(typingIntervalRef.current!);
        setTypingMessageId(null);
        setDisplayedText("");
        setIsTypingComplete(true); // Typing animation complete
      }
    }, typingSpeed);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !isTypingComplete) return;

    const userMessage: Message = {
      id: Date.now(),
      text: inputMessage.trim(),
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputMessage("");
    setIsLoading(true);
    setIsTypingComplete(false); // Disable further inputs until response is complete

    // Create new AbortController for this request
    abortControllerRef.current = new AbortController();

    try {
      // Call the AI chat API with abort signal
      // Get current user info for robust fallback
      const currentUserInfo = authService.getCurrentUserInfo();
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include session cookies
        body: JSON.stringify({
          message: userMessage.text,
          userId: userId,
          // Include user info as fallback for published environments
          userInfo: currentUserInfo ? {
            id: currentUserInfo.id,
            email: currentUserInfo.email,
            fullName: currentUserInfo.fullName
          } : null,
        }),
        signal: abortControllerRef.current.signal,
      });

      const data = await response.json();

      if (data.success && data.message) {
        const botResponseId = Date.now() + 1;
        const botResponse: Message = {
          id: botResponseId,
          text: data.message,
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, botResponse]);
        
        // Start typing animation after a brief delay and change avatar to pointing
        setTimeout(() => {
          setAvatarPose('pointing'); // Change to pointing pose when bot responds
          typeMessage(data.message, botResponseId);
        }, 100);
      } else {
        // Handle error from AI service
        const errorMessageId = Date.now() + 1;
        const errorMessage: Message = {
          id: errorMessageId,
          text: data.message || "I apologize, but I'm having trouble responding right now. Please try again.",
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        
        // Start typing animation for error message
        setTimeout(() => {
          typeMessage(errorMessage.text, errorMessageId);
        }, 100);
      }
    } catch (error: any) {
      console.error("Chat API error:", error);
      
      // Don't show error message if request was aborted
      if (error.name !== 'AbortError') {
        const errorMessageId = Date.now() + 1;
        const errorMessage: Message = {
          id: errorMessageId,
          text: "I'm sorry, I'm having connection issues. Please check your internet and try again.",
          sender: "bot",
          timestamp: new Date(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        
        // Start typing animation for error message
        setTimeout(() => {
          typeMessage(errorMessage.text, errorMessageId);
        }, 100);
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && isTypingComplete && !isLoading) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleDomainClick = async (domain: Domain) => {
    if (!isTypingComplete || isLoading) return; // Prevent clicks during typing
    
    if (domain === 'risk-analysis') {
      // Automatically trigger risk profiling for risk analysis
      const riskMessage = "I want to start my risk profiling assessment";
      setSelectedDomain(null);
      setAvatarPose('professional');
      setIsTypingComplete(false); // Disable further inputs
      
      // Send risk profiling message directly
      const userMessage: Message = {
        id: Date.now(),
        text: riskMessage,
        sender: "user",
        timestamp: new Date(),
      };
      
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);
      
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: riskMessage,
            userId: userId,
          }),
        });
        
        const data = await response.json();
        
        if (data.success && data.message) {
          const botResponseId = Date.now() + 1;
          const botResponse: Message = {
            id: botResponseId,
            text: data.message,
            sender: "bot",
            timestamp: new Date(),
          };
          setMessages((prev) => [...prev, botResponse]);
          
          setTimeout(() => {
            setAvatarPose('pointing');
            typeMessage(data.message, botResponseId);
          }, 100);
        }
      } catch (error) {
        console.error("Risk profiling auto-send error:", error);
      } finally {
        setIsLoading(false);
      }
    } else {
      setSelectedDomain(selectedDomain === domain ? null : domain);
      setAvatarPose('question');
    }
  };

  const handleQuestionClick = (question: string) => {
    if (!isTypingComplete || isLoading) return; // Prevent clicking if typing animation is active
    setInputMessage(question);
    setSelectedDomain(null); // Hide questions after selection
    setAvatarPose('professional'); // Change to professional pose when selecting a specific question
  };

  const getDomainIcon = (domain: Domain) => {
    switch (domain) {
      case 'financial-planning': return IndianRupee;
      case 'taxation': return Calculator;
      case 'investing': return TrendingUp;
      case 'risk-analysis': return PieChart;
      default: return Calculator;
    }
  };

  const getDomainTitle = (domain: Domain) => {
    switch (domain) {
      case 'financial-planning': return 'Financial Planning';
      case 'taxation': return 'Taxation';
      case 'investing': return 'Investing';
      case 'risk-analysis': return 'Risk Analysis';
      default: return 'Unknown';
    }
  };

  return (
    <div className="w-full h-full flex flex-col">
      {/* Messages Area - ChatGPT style */}
      <div className="flex-1 overflow-y-auto px-4 py-6 mobile-chat-container">
        <div className="max-w-4xl mx-auto space-y-3 lg:space-y-6">
          {messages.map((message, index) => (
            <div key={message.id} className="group mobile-message-wrapper">
              <div className={`flex ${message.sender === "user" ? "justify-end" : "items-start"}`}>
                {/* Show avatar for all bot messages */}
                {message.sender === "bot" && (
                  <div className="flex-shrink-0 mr-6 lg:mr-6 mobile-bot-message">
                    <AnimatedAvatar pose={avatarPose} />
                  </div>
                )}
                <div className={`max-w-2xl lg:max-w-2xl ${message.sender === "user" ? "bg-white/90 backdrop-blur-sm rounded-2xl px-4 py-3 shadow-sm mobile-user-message" : "mt-2"}`}>
                  {message.sender === "bot" ? (
                    <div className="text-gray-800 text-base lg:text-base prose prose-sm max-w-none mobile-bot-text">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {typingMessageId === message.id ? displayedText : message.text}
                      </ReactMarkdown>
                      {typingMessageId === message.id && (
                        <span className="typing-cursor">|</span>
                      )}
                    </div>
                  ) : (
                    <p className="text-gray-800 whitespace-pre-wrap text-sm lg:text-sm mobile-user-message">
                      {message.text}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
          
          {/* Loading indicator with typing dots */}
          {isLoading && (
            <div className="group mobile-message-wrapper">
              <div className="flex">
                <div className="flex-shrink-0 mr-6 lg:mr-6 mobile-bot-message">
                  <AnimatedAvatar pose="pointing" />
                </div>
                <div className="max-w-2xl">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-500 text-sm lg:text-base">Financial Friend is thinking</span>
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Domain Buttons and Input Area */}
      <div className="border-t border-black/10 bg-transparent p-4 mobile-domain-buttons">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {(['financial-planning', 'taxation', 'investing', 'risk-analysis'] as Domain[]).map((domain) => {
              const IconComponent = getDomainIcon(domain);
              return (
                <Button
                  key={domain}
                  onClick={() => (isTypingComplete && !isLoading) && handleDomainClick(domain)}
                  variant={selectedDomain === domain ? "default" : "outline"}
                  disabled={!isTypingComplete || isLoading}
                  className={`h-12 rounded-full font-medium transition-all duration-300 transform ${
                    isTypingComplete && !isLoading 
                      ? 'hover:scale-105 hover:shadow-md cursor-pointer' 
                      : 'cursor-not-allowed opacity-50'
                  } ${
                    selectedDomain === domain 
                      ? "bg-[#FFD8C8] text-black border-black shadow-lg" 
                      : "border-gray-300 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <IconComponent size={16} className="mr-2" />
                  {getDomainTitle(domain)}
                </Button>
              );
            })}
          </div>

          {/* Question Cards */}
          {selectedDomain && (
            <div className="mb-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {domainQuestions[selectedDomain].map((question, index) => (
                  <Card
                    key={index}
                    className={`p-3 transition-all duration-300 border border-gray-300 bg-white/90 backdrop-blur-sm shadow-sm ${
                      isTypingComplete && !isLoading 
                        ? 'cursor-pointer hover:shadow-lg hover:scale-105 hover:border-black hover:bg-white' 
                        : 'cursor-not-allowed opacity-50'
                    }`}
                    onClick={() => (isTypingComplete && !isLoading) && handleQuestionClick(question)}
                  >
                    <p className="text-sm text-gray-700 font-medium">{question}</p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Input Area - ChatGPT style */}
          <div className="relative">
            <Input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me about budgeting, investments, savings..."
              className="w-full border border-gray-300 rounded-xl px-4 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black bg-white/90 backdrop-blur-sm shadow-sm text-base"
              disabled={isLoading || !isTypingComplete}
            />
            <Button
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim() || !isTypingComplete}
              className={`absolute right-2 top-1/2 transform -translate-y-1/2 text-white p-2 rounded-lg transition-all duration-200 ${
                isTypingComplete 
                  ? 'bg-black hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed' 
                  : 'bg-gray-400 cursor-not-allowed opacity-50'
              }`}
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Send size={18} />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}