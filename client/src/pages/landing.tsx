import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import logoPath from "../assets/logo.png";

export default function Landing() {
  const [displayedText, setDisplayedText] = useState("");
  const fullText = "WELCOME TO FINANCIAL FRIEND AI";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i < fullText.length) {
        setDisplayedText(fullText.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col overflow-hidden" style={{backgroundColor: '#FFDACC', fontFamily: 'Arial, sans-serif'}}>
      {/* Header */}
      <header className="p-6 flex items-center">
        <div className="flex items-center space-x-3">
          <img 
            src={logoPath} 
            alt="Financial Friend Logo" 
            className="h-16 w-auto animate-pulse"
          />
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <div className="page-transition text-center">
          {/* Typewriter Animation Text */}
          <h1 className="text-4xl md:text-5xl font-bold mb-12 max-w-4xl text-black uppercase tracking-wide">
            {displayedText}
          </h1>

          {/* Call to Action Button */}
          <Link 
            to="/login"
            className="bg-black text-white px-12 py-4 rounded-full text-xl font-semibold 
                       transform hover:scale-105 hover:bg-gray-800 transition-all duration-300 
                       shadow-lg hover:shadow-xl"
          >
            Start Now
          </Link>
        </div>
      </main>
    </div>
  );
}