// Test utility for reCAPTCHA functionality
import { loadRecaptchaScript, getRecaptchaConfig, getDebugInfo } from './recaptcha';

export const testRecaptchaSetup = async (): Promise<{
  success: boolean;
  messages: string[];
  debugInfo: any;
}> => {
  const messages: string[] = [];
  let success = false;

  try {
    messages.push('🔍 Starting reCAPTCHA test...');
    
    // Get current domain and config
    const debugInfo = getDebugInfo();
    const config = getRecaptchaConfig();
    
    messages.push(`📍 Current domain: ${debugInfo.hostname}`);
    messages.push(`🔑 Site key: ${config.siteKey.substring(0, 10)}...`);
    messages.push(`🏠 Is Replit domain: ${config.isReplit}`);
    
    // Test script loading
    messages.push('📦 Testing script loading...');
    await loadRecaptchaScript();
    messages.push('✅ reCAPTCHA script loaded successfully');
    
    // Test grecaptcha availability
    if ((window as any).grecaptcha && (window as any).grecaptcha.render) {
      messages.push('✅ grecaptcha API is available');
    } else {
      messages.push('❌ grecaptcha API not available');
      return { success: false, messages, debugInfo };
    }
    
    // Test container creation
    let testContainer = document.getElementById('recaptcha-test-container');
    if (!testContainer) {
      testContainer = document.createElement('div');
      testContainer.id = 'recaptcha-test-container';
      testContainer.style.position = 'absolute';
      testContainer.style.top = '-9999px';
      testContainer.style.left = '-9999px';
      document.body.appendChild(testContainer);
    }
    
    messages.push('✅ Test container created');
    
    success = true;
    messages.push('🎉 reCAPTCHA setup test completed successfully!');
    
    return { success, messages, debugInfo };
    
  } catch (error: any) {
    messages.push(`❌ Error: ${error.message}`);
    return { success: false, messages, debugInfo: getDebugInfo() };
  }
};

export const displayTestResults = (results: Awaited<ReturnType<typeof testRecaptchaSetup>>) => {
  console.group('🧪 reCAPTCHA Test Results');
  
  results.messages.forEach(message => {
    if (message.includes('❌')) {
      console.error(message);
    } else if (message.includes('⚠️')) {
      console.warn(message);
    } else {
      console.log(message);
    }
  });
  
  console.log('📊 Debug Information:');
  console.table(results.debugInfo);
  
  if (results.success) {
    console.log('%c🎉 Test PASSED - reCAPTCHA is ready!', 'color: green; font-weight: bold;');
  } else {
    console.log('%c❌ Test FAILED - Check errors above', 'color: red; font-weight: bold;');
  }
  
  console.groupEnd();
};