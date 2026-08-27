'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { pinLoginAction } from '@/lib/pin-auth';

export default function LoginPage() {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = useCallback((index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;

    const newDigits = [...digits];
    newDigits[index] = value.slice(-1);
    setDigits(newDigits);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newDigits.every((d) => d !== '')) {
      const pin = newDigits.join('');
      setIsLoading(true);
      pinLoginAction(pin).then((result) => {
        if (result?.error) {
          setError(result.error);
          setDigits(['', '', '', '', '', '']);
          setIsLoading(false);
          inputRefs.current[0]?.focus();
        }
      }).catch(() => {
        router.refresh();
      });
    }
  }, [digits, router]);

  const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  }, [digits]);

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newDigits = [...digits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setDigits(newDigits);
    setError('');

    const nextEmpty = newDigits.findIndex((d) => d === '');
    const focusIndex = nextEmpty === -1 ? 5 : nextEmpty;
    inputRefs.current[focusIndex]?.focus();

    if (newDigits.every((d) => d !== '')) {
      const pin = newDigits.join('');
      setIsLoading(true);
      pinLoginAction(pin).then((result) => {
        if (result?.error) {
          setError(result.error);
          setDigits(['', '', '', '', '', '']);
          setIsLoading(false);
          inputRefs.current[0]?.focus();
        }
      }).catch(() => {
        router.refresh();
      });
    }
  }, [digits, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm w-full max-w-sm p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Job Tracker</h1>
          <p className="mt-2 text-sm text-gray-500">Enter your PIN</p>
        </div>

        <div className="flex justify-center gap-3 mb-6">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="password"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              disabled={isLoading}
              className="w-12 h-14 text-center text-2xl font-bold border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              autoComplete="one-time-code"
            />
          ))}
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg text-center mb-4">{error}</p>
        )}

        <button
          type="button"
          onClick={() => {
            const pin = digits.join('');
            if (pin.length !== 6) {
              setError('Enter all 6 digits.');
              return;
            }
            setIsLoading(true);
            pinLoginAction(pin).then((result) => {
              if (result?.error) {
                setError(result.error);
                setDigits(['', '', '', '', '', '']);
                setIsLoading(false);
                inputRefs.current[0]?.focus();
              }
            }).catch(() => {
              router.refresh();
            });
          }}
          disabled={isLoading || digits.some((d) => d === '')}
          className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? 'Unlocking...' : 'Unlock'}
        </button>
      </div>
    </div>
  );
}
