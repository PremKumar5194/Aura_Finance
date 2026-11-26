import React, { useState } from 'react';
import {
  ActiveCurrency,
  SUPPORTED_CURRENCIES,
  DEFAULT_USD_TO_INR_RATE,
  convertAmount,
} from '../utils/currencies';
import { X, ArrowRightLeft, Check, Sparkles, AlertCircle } from 'lucide-react';

interface CurrencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCurrency: string;
  currentSymbol: string;
  totalTransactionsCount: number;
  totalBillsCount: number;
  onConvertCurrency: (
    targetCurrency: ActiveCurrency,
    exchangeRate: number,
    convertAllAmounts: boolean
  ) => void;
}

export const CurrencyModal: React.FC<CurrencyModalProps> = ({
  isOpen,
  onClose,
  currentCurrency,
  currentSymbol,
  totalTransactionsCount,
  totalBillsCount,
  onConvertCurrency,
}) => {
  const activeCode: ActiveCurrency = currentCurrency === 'USD' ? 'USD' : 'INR';
  const oppositeCode: ActiveCurrency = activeCode === 'INR' ? 'USD' : 'INR';

  const [selectedCurrency, setSelectedCurrency] = useState<ActiveCurrency>(oppositeCode);
  const [exchangeRate, setExchangeRate] = useState<number>(DEFAULT_USD_TO_INR_RATE);
  const [rateInput, setRateInput] = useState<string>(String(DEFAULT_USD_TO_INR_RATE));

  // Reset target to the opposite currency whenever modal opens
  React.useEffect(() => {
    if (isOpen) {
      setSelectedCurrency(activeCode === 'INR' ? 'USD' : 'INR');
      setExchangeRate(DEFAULT_USD_TO_INR_RATE);
      setRateInput(String(DEFAULT_USD_TO_INR_RATE));
    }
  }, [isOpen, activeCode]);

  if (!isOpen) return null;

  const isSwitching = selectedCurrency !== activeCode;
  const targetInfo = SUPPORTED_CURRENCIES[selectedCurrency];

  const handleRateChange = (val: string) => {
    setRateInput(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed > 0) {
      setExchangeRate(parsed);
    }
  };

  const handleApplyConversion = (convertAllAmounts: boolean) => {
    onConvertCurrency(selectedCurrency, exchangeRate, convertAllAmounts);
    onClose();
  };

  // Live preview numbers
  const sampleAmount = activeCode === 'INR' ? 85000 : 1000;
  const convertedSample = convertAmount(sampleAmount, activeCode, selectedCurrency, exchangeRate);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-labelledby="currency-modal-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="currency-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white"
              >
                Currency & Converter
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between Indian Rupee (₹) and US Dollar ($)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close currency modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          {/* Currency Selection Cards */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Select Currency
            </label>
            <div className="grid grid-cols-2 gap-3">
              {(['INR', 'USD'] as ActiveCurrency[]).map((code) => {
                const info = SUPPORTED_CURRENCIES[code];
                const isCurrent = activeCode === code;
                const isSelected = selectedCurrency === code;

                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedCurrency(code)}
                    className={`p-3.5 rounded-xl border text-left transition-all relative ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/10 dark:bg-indigo-500/15 text-slate-900 dark:text-white ring-1 ring-indigo-500'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-2xl select-none" role="img" aria-label={info.country}>
                        {info.flag}
                      </span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {info.code}
                      </span>
                      <span className="text-sm font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        ({info.symbol})
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {info.name}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversion Controls (When switching) */}
          {isSwitching ? (
            <div className="space-y-4 pt-1">
              {/* Exchange Rate Input */}
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                    <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Conversion Rate</span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                    1 USD = ₹{exchangeRate.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
                      ₹ per $1
                    </span>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="1000"
                      value={rateInput}
                      onChange={(e) => handleRateChange(e.target.value)}
                      className="w-full pl-20 pr-3 py-1.5 text-xs font-mono font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      placeholder="85.00"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRateChange('85.0')}
                    className="px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                  >
                    Reset (85.0)
                  </button>
                </div>

                {/* Live Preview Box */}
                <div className="pt-2 border-t border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Example:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {currentSymbol}
                    {sampleAmount.toLocaleString('en-IN')} →{' '}
                    <strong className="text-indigo-600 dark:text-indigo-400">
                      {targetInfo.symbol}
                      {convertedSample.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </strong>
                  </span>
                </div>
              </div>

              {/* Notice */}
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-800 dark:text-amber-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  Converting will update all your numbers ({totalTransactionsCount} expenses,{' '}
                  {totalBillsCount} bills, income, budgets, and savings goals) by this exchange rate.
                </span>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleApplyConversion(true)}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-500/20 transition-colors flex items-center justify-center gap-2"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Convert All Amounts to {targetInfo.code} ({targetInfo.symbol})</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleApplyConversion(false)}
                  className="w-full py-2 px-4 rounded-xl font-medium text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  Change Symbol Only (Keep existing numbers)
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 text-center space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                {targetInfo.name} ({targetInfo.symbol}) is currently active.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                To convert your amounts, click on the other currency card above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
