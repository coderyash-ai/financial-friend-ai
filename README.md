# Financial Friend AI - Complete Development Setup

A modern, comprehensive financial advisory web application built with React, TypeScript, and Express.js. Optimized for localhost development with zero configuration required.

## 🚀 Features

- **AI-Powered Financial Chatbot** - Intelligent financial advice using Mistral AI
- **10+ Financial Calculators** - SIP, SWP, Retirement, EMI, Goal Planning and more
- **Firebase Authentication** - Phone and email authentication
- **Responsive Design** - Mobile-first design with Tailwind CSS
- **Real-time Charts** - Interactive financial visualizations with Recharts

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **npm** or **yarn** package manager
- **Git** (optional, for version control)

## 🚀 Quick Start (Localhost)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

### 3. Access the Application
- Open your browser: `http://localhost:5000`
- The app serves both frontend and backend on the same port

**That's it! No additional configuration needed.**

## 🔧 Optional Configuration

The project includes pre-configured settings, but you can customize:

### Environment Variables (`.env`)
```bash
# Firebase Configuration (pre-configured)
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_PROJECT_ID=

# AI Service (optional)
MISTRAL_API_KEY=your_mistral_key_here
```

## 📁 Project Structure

```
financial-friend-ai/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── calculators/# Financial calculators
│   │   │   └── ui/         # UI components
│   │   ├── pages/         # Application pages
│   │   ├── lib/           # Utilities and API configuration
│   │   └── hooks/         # Custom React hooks
├── server/                # Express.js backend
│   ├── index.ts          # Main server file
│   ├── routes.ts         # API routes
│   ├── ai-service.ts     # AI chatbot service
│   └── storage.ts        # Data storage
├── shared/               # Shared types and schemas
├── .env                  # Environment variables (pre-configured)
├── start.js             # Simple startup script
└── package.json         # Dependencies and scripts
```

## 🔐 Authentication Setup

1. **Enable Authentication** in Firebase Console
2. **Enable Phone Authentication** and **Email/Password** authentication
3. **Add Authorized Domains** including your deployed Firebase Hosting URL
4. **Configure reCAPTCHA** for phone authentication

## 🔑 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_FIREBASE_API_KEY` | Firebase API Key | ✅ Yes |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | ✅ Yes |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | ✅ Yes |

## 🧮 Available Calculators

1. **SIP Calculator** - Systematic Investment Plan
2. **Step-Up SIP Calculator** - SIP with annual increment
3. **SWP Calculator** - Systematic Withdrawal Plan
4. **Retirement Calculator** - Comprehensive retirement planning
5. **EMI Calculator** - Loan EMI calculations
6. **Goal Planning Calculator** - Child Education, Marriage, Home, Car, Wealth Creation

## 🤖 AI Chatbot Features

- Financial advice and planning
- Stock market insights
- Investment recommendations
- Tax planning guidance
- Real-time financial data integration

## 🎨 UI/UX Features

- **Modern Design** with Tailwind CSS
- **Responsive Layout** for all devices
- **Interactive Charts** with Recharts
- **Smooth Animations** and transitions
- **Professional Color Scheme**

## 📱 Mobile Optimization

- Mobile-first responsive design
- Touch-friendly calculator interfaces
- Optimized chat experience for mobile
- Fast loading with optimized assets

## 🛠️ Development Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run check        # TypeScript type checking
```

## 🔧 Troubleshooting

### Common Localhost Issues:

1. **Server Won't Start**
   ```bash
   # Check if port 5000 is available
   lsof -i :5000
   
   # Kill any process using the port
   kill -9 $(lsof -t -i:5000)
   
   # Try starting again
   npm run dev
   ```

2. **"Module not found" Errors**
   ```bash
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Firebase Authentication Issues**
   - The app uses pre-configured Firebase settings
   - Authentication works offline with graceful fallbacks
   - Check browser console for specific errors

4. **API Connection Problems**
   - Ensure both frontend and backend are running on port 5000
   - Check that `/api/health` endpoint responds: `curl http://localhost:5000/api/health`
   - Restart the server if API calls fail

5. **Build Errors**
   ```bash
   # Clean build cache
   npm run clean
   npm install
   npm run dev
   ```

### Quick Fixes:

- **Clear browser cache** if styles don't load
- **Restart the development server** for TypeScript errors
- **Check Node.js version**: `node --version` (should be v18+)
- **Check npm version**: `npm --version`

## 📞 Support

For technical issues:
- Check the browser console for error messages
- Verify all dependencies are installed: `npm list`
- Try running on a different port by changing the PORT environment variable
- The application includes comprehensive error handling and fallbacks

## 📄 License

This project is licensed under the MIT License.

---

**Ready for Production Deployment** 🚀