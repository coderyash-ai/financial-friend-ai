import React from 'react';
import { AlertCircle } from 'lucide-react';

interface TrialAccountInfoProps {
  onUseDemoLogin: () => void;
}

export const TrialAccountInfo: React.FC<TrialAccountInfoProps> = ({ onUseDemoLogin }) => {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
      <div className="flex items-start">
        <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 mr-3 flex-shrink-0" />
        <div className="text-sm">
          <h3 className="font-medium text-amber-800 mb-2">
            Twilio Trial Account Limitation
          </h3>
          <p className="text-amber-700 mb-3">
            To send SMS to your phone number, it needs to be verified in the Twilio Console first.
          </p>
          <div className="space-y-2">
            <p className="text-amber-700">
              <strong>Quick Solutions:</strong>
            </p>
            <ul className="list-disc list-inside text-amber-700 space-y-1">
              <li>Use demo login: <code className="bg-amber-100 px-1 rounded">demo@example.com</code> / <code className="bg-amber-100 px-1 rounded">password</code></li>
              <li>Or verify your phone number at: <a href="https://console.twilio.com/us1/develop/phone-numbers/manage/verified" target="_blank" rel="noopener noreferrer" className="underline">Twilio Console</a></li>
            </ul>
          </div>
          <button
            onClick={onUseDemoLogin}
            className="mt-3 bg-amber-600 hover:bg-amber-700 text-white text-xs px-3 py-1 rounded transition-colors"
          >
            Use Demo Login
          </button>
        </div>
      </div>
    </div>
  );
};