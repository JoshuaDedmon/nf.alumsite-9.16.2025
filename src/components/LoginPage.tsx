import React, { useState } from 'react';
import { supabase, getUserByUsername, sendOTP, verifyOTP } from '../services/supabase';
import { Mail } from 'lucide-react';

const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'error' | 'success' } | null>(null);
  const [isEmailMode, setIsEmailMode] = useState(false);
  const [showOTPInput, setShowOTPInput] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const trimmedInput = (isEmailMode ? email : username).trim().toLowerCase();
      if (!trimmedInput) {
        throw new Error(`Please enter your ${isEmailMode ? 'email' : 'username'}`);
      }

      let userEmail = trimmedInput;
      if (!isEmailMode) {
        const user = await getUserByUsername(trimmedInput);
        if (!user) {
          throw new Error('User not found. Please check your username or contact admin.');
        }
        userEmail = user.email;
        setEmail(user.email);
      }

      await sendOTP(userEmail);
      setShowOTPInput(true);
      setMessage({
        text: 'Check your email for the verification code',
        type: 'success'
      });
    } catch (error: any) {
      setMessage({
        text: error.message || 'An error occurred during login',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      await verifyOTP(email, otpCode);
      setMessage({
        text: 'Login successful!',
        type: 'success'
      });
    } catch (error: any) {
      setMessage({
        text: error.message || 'Invalid verification code',
        type: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsEmailMode(!isEmailMode);
    setUsername('');
    setEmail('');
    setOtpCode('');
    setShowOTPInput(false);
    setMessage(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 px-4">
      <div className="w-full max-w-md">
        <div className="bg-white p-8 rounded-lg shadow-xl space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#4d1979]">
              Neeley Fellows Alumni Portal
            </h1>
          </div>
          
          {!showOTPInput ? (
            <form className="space-y-6" onSubmit={handleSendOTP}>
              <div>
                <label htmlFor="input" className="block text-sm font-medium text-gray-700">
                  {isEmailMode ? 'Email' : 'Username'}
                </label>
                <div className="mt-1">
                  <input
                    id="input"
                    name="input"
                    type={isEmailMode ? 'email' : 'text'}
                    required
                    value={isEmailMode ? email : username}
                    onChange={(e) => isEmailMode ? setEmail(e.target.value) : setUsername(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm text-gray-900"
                    placeholder={isEmailMode ? 'Enter your email' : 'Enter your username'}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck="false"
                  />
                </div>
              </div>

              {message && (
                <div 
                  className={`p-3 rounded-md ${
                    message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`group relative w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-[#4d1979] hover:bg-[#3d1461] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 ${
                    loading ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? (
                    <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    </span>
                  ) : (
                    <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                      <Mail className="h-4 w-4 text-purple-300" />
                    </span>
                  )}
                  {loading ? 'Sending Code...' : 'Send Verification Code'}
                </button>
              </div>
            </form>
          ) : (
            <form className="space-y-6" onSubmit={handleVerifyOTP}>
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700">
                  Verification Code
                </label>
                <div className="mt-1">
                  <input
                    id="otp"
                    name="otp"
                    type="text"
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm text-gray-900"
                    placeholder="Enter verification code"
                    autoComplete="off"
                    maxLength={6}
                  />
                </div>
              </div>

              {message && (
                <div 
                  className={`p-3 rounded-md ${
                    message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
                  }`}
                >
                  {message.text}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`group relative w-full flex justify-center py-2 px-4 border border-transparent rounded-md text-sm font-medium text-white bg-[#4d1979] hover:bg-[#3d1461] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 ${
                    loading ? 'opacity-70 cursor-not-allowed' : ''
                  }`}
                >
                  {loading ? 'Verifying...' : 'Login'}
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setShowOTPInput(false);
                    setOtpCode('');
                    setMessage(null);
                  }}
                  className="w-full text-center text-sm text-purple-600 hover:text-purple-500"
                >
                  Back to login
                </button>
              </div>
            </form>
          )}

          <div className="text-center text-xs space-y-2">
            {!showOTPInput && (
              <button
                onClick={toggleMode}
                className="text-purple-600 hover:text-purple-500"
              >
                {isEmailMode ? 'Back to username login' : 'Forgot username?'}
              </button>
            )}
            <p className="text-gray-500">
              For help with login, email{' '}
              <a href="mailto:admin@neeleyfellows.com" className="text-purple-600 hover:text-purple-500">
                admin@neeleyfellows.com
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;