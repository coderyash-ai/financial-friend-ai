// Utility for managing reCAPTCHA configuration and loading for Replit domains

interface RecaptchaConfig {
  siteKey: string;
  domain: string;
  isReplit: boolean;
}

export const getRecaptchaConfig = (): RecaptchaConfig => {
  const hostname = window.location.hostname;
  const isReplit = hostname.includes('.replit.dev') || hostname.includes('.replit.app');
  
  // Primary site key that should work across domains
  const siteKey = (import.meta as any).env?.VITE_RECAPTCHA_SITE_KEY || "YOUR_RECAPTCHA_SITE_KEY_HERE";
  
  console.log('reCAPTCHA Config:', {
    hostname,
    isReplit,
    siteKey: siteKey.substring(0, 10) + '...'
  });
  
  return {
    siteKey,
    domain: hostname,
    isReplit
  };
};

export const loadRecaptchaScript = (): Promise<boolean> => {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
      resolve(true);
      return;
    }
    
    // Check if script tag already exists
    const existingScript = document.querySelector('script[src*="recaptcha"]');
    if (existingScript) {
      // Wait for existing script to load
      let attempts = 0;
      const checkInterval = setInterval(() => {
        attempts++;
        if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
          clearInterval(checkInterval);
          resolve(true);
        } else if (attempts > 50) {
          clearInterval(checkInterval);
          reject(new Error('Existing reCAPTCHA script failed to load'));
        }
      }, 200);
      return;
    }
    
    // Create new script tag
    const script = document.createElement('script');
    script.src = 'https://www.google.com/recaptcha/api.js';
    script.async = true;
    script.defer = true;
    
    script.onload = () => {
      console.log('reCAPTCHA script loaded successfully');
      // Wait a bit for initialization
      setTimeout(() => {
        if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
          resolve(true);
        } else {
          reject(new Error('reCAPTCHA API not available after script load'));
        }
      }, 500);
    };
    
    script.onerror = () => {
      console.error('Failed to load reCAPTCHA script');
      reject(new Error('Failed to load reCAPTCHA script'));
    };
    
    document.head.appendChild(script);
    console.log('reCAPTCHA script added to document');
  });
};

export const validateDomainForRecaptcha = (domain: string): boolean => {
  // List of known working domains/patterns
  const allowedPatterns = [
    /^localhost$/,
    /^127\.0\.0\.1$/,
    /^.*\.replit\.dev$/,
    /^.*\.replit\.app$/,
    /^.*\.replit\.co$/,
  ];
  
  const isAllowed = allowedPatterns.some(pattern => pattern.test(domain));
  console.log('Domain validation:', { domain, isAllowed });
  
  return isAllowed;
};

export const getDebugInfo = () => {
  const hostname = window.location.hostname;
  const origin = window.location.origin;
  const config = getRecaptchaConfig();
  
  return {
    hostname,
    origin,
    config,
    grecaptchaLoaded: !!(window as any).grecaptcha,
    grecaptchaRender: !!((window as any).grecaptcha && (window as any).grecaptcha.render),
    userAgent: navigator.userAgent,
    cookies: document.cookie ? 'enabled' : 'disabled',
    localStorage: (() => {
      try {
        localStorage.setItem('test', 'test');
        localStorage.removeItem('test');
        return 'enabled';
      } catch {
        return 'disabled';
      }
    })()
  };
};