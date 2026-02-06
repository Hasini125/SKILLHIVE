import React, { useState } from 'react';
import { useCoins } from '../hooks/useCoins';
import { useAuth } from '../hooks/useAuth';

type ActionType = 'buy' | 'exchange' | null;
type ModalStep = 'details' | 'otp' | null;

interface TransactionModalProps {
  modalStep: ModalStep;
  actionType: ActionType;
  formAmount: number;
  cost: number;
  money: number;
  otp: string;
  generatedOtp?: string;
  email?: string;
  onClose: () => void;
  onDetailsSubmit: (e: React.FormEvent) => void;
  onOtpSubmit: (e: React.FormEvent) => void;
  setOtp: React.Dispatch<React.SetStateAction<string>>;
}

const TransactionModal: React.FC<TransactionModalProps> = ({
  modalStep,
  actionType,
  formAmount,
  cost,
  money,
  otp,
  generatedOtp,
  email,
  onClose,
  onDetailsSubmit,
  onOtpSubmit,
  setOtp,
}) => {
  if (!modalStep) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-70 z-40 backdrop-blur-sm" onClick={onClose}></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-[#111827] p-8 rounded-2xl shadow-2xl z-50 w-11/12 max-w-md border border-gray-200 dark:border-gray-700 text-left">
         <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors">
           <i className="fas fa-times text-xl"></i>
         </button>
         
         {modalStep === 'details' && (
           <form onSubmit={onDetailsSubmit} className="animate-fade-in-down">
              <h3 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-white">
                  {actionType === 'buy' ? 'Confirm Purchase' : 'Confirm Exchange'}
              </h3>
              
              <div className="text-center mb-8">
                  {actionType === 'buy' ? (
                      <>
                        <div className="text-4xl mb-2 font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">💎 {formAmount}</div>
                        <p className="text-gray-500 dark:text-gray-400">Total Cost</p>
                        <div className="text-3xl font-bold text-green-500">₹{cost}</div>
                      </>
                  ) : (
                      <>
                        <div className="text-4xl mb-2 font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">💎 {formAmount}</div>
                        <p className="text-gray-500 dark:text-gray-400">You will receive</p>
                        <div className="text-3xl font-bold text-green-500">₹{money}</div>
                      </>
                  )}
                  <p className="mt-4 text-xs text-gray-400">
                    {actionType === 'buy' 
                        ? "Click below to generate an OTP for payment verification."
                        : "Click below to generate an OTP to verify withdrawal."}
                  </p>
              </div>

              <button type="submit" className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-lg shadow-lg hover:from-purple-600 hover:to-pink-600 transition-all transform hover:scale-105">
                  Generate OTP
              </button>
           </form>
         )}

         {modalStep === 'otp' && (
            <form onSubmit={onOtpSubmit} className="animate-fade-in-down">
                <h3 className="text-2xl font-bold text-center mb-4 text-gray-800 dark:text-white">Verify OTP</h3>
                
                {/* Simulated Pop-up/Notification Message */}
                <div className="bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 p-4 mb-6 rounded-lg relative shadow-inner">
                    <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
                        New
                    </div>
                    <div className="flex items-start space-x-3">
                        <div className="bg-green-100 p-2 rounded-full">
                            <i className="fas fa-envelope text-green-600"></i>
                        </div>
                        <div>
                            <p className="font-bold text-gray-800 dark:text-gray-200 text-sm">Message from SkillHive</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">To: {email}</p>
                            <p className="text-gray-700 dark:text-gray-300 text-sm">
                                Your One-Time Password is: <span className="font-mono font-bold text-lg text-purple-600 dark:text-purple-400 select-all">{generatedOtp}</span>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Enter OTP</label>
                    <input 
                        type="text" 
                        value={otp} 
                        onChange={(e) => setOtp(e.target.value)}
                        className="w-full text-center text-3xl tracking-widest p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-[#1f2937] text-gray-900 dark:text-white"
                        placeholder="••••"
                        maxLength={4}
                        autoFocus
                        required
                    />
                </div>
                <button type="submit" className="w-full py-3 bg-green-500 text-white font-bold rounded-lg shadow-lg hover:bg-green-600 transition-all transform hover:scale-105">
                    {actionType === 'buy' ? 'Complete Purchase' : 'Complete Exchange'}
                </button>
            </form>
         )}
      </div>
    </>
  );
};

const SwapCoinsPage: React.FC = () => {
  const { user } = useAuth();
  const { totalCoins, addCoins, exchangeCoins } = useCoins();
  const [buyAmount, setBuyAmount] = useState<number | ''>('');
  const [exchangeAmount, setExchangeAmount] = useState<number | ''>('');
  
  const [modalStep, setModalStep] = useState<ModalStep>(null);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string>('');

  // Rates
  const BUY_RATE = 10;
  const SELL_RATE = 7;

  // Derived values
  const activeAmount = actionType === 'buy' ? Number(buyAmount) : Number(exchangeAmount);
  const cost = activeAmount * BUY_RATE;
  const money = activeAmount * SELL_RATE;

  const handleBuyClick = () => {
      if (!buyAmount || buyAmount <= 0) return alert("Please enter a valid amount");
      setActionType('buy');
      setModalStep('details');
      setOtp('');
  };

  const handleExchangeClick = () => {
      if (!exchangeAmount || exchangeAmount <= 0) return alert("Please enter a valid amount");
      if (Number(exchangeAmount) > totalCoins) return alert("Insufficient balance");
      setActionType('exchange');
      setModalStep('details');
      setOtp('');
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Generate a random 4-digit OTP
    const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(newOtp);
    // OTP is now displayed on screen in the next step, no alert needed
    setModalStep('otp');
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (otp !== generatedOtp) {
        return alert("❌ Invalid OTP. Please try again.");
    }

    if (actionType === 'buy') {
        addCoins(activeAmount, 'purchased');
        alert(`✅ Successfully purchased ${activeAmount} coins!`);
        setBuyAmount('');
    } else {
        if (exchangeCoins(activeAmount)) {
            alert(`✅ Successfully exchanged ${activeAmount} coins for ₹${money}. Amount will be credited to your linked bank account within 24 hours.`);
            setExchangeAmount('');
        } else {
            alert("Insufficient coins for exchange.");
        }
    }
    setModalStep(null);
    setActionType(null);
    setOtp('');
    setGeneratedOtp('');
  };

  return (
    <div className="min-h-full flex flex-col items-center pt-8 pb-12 px-4">
       {/* Header */}
       <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-16 flex items-center justify-center gap-3">
         <i className="fas fa-coins text-yellow-400 text-4xl"></i> Manage Your SwapCoins
       </h1>

       {/* Buy Section */}
       <div className="w-full max-w-md text-center mb-16">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Buy SwapCoins</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">1 SwapCoin = ₹10</p>
          
          <div className="space-y-4">
             <input 
               type="number"
               value={buyAmount}
               onChange={(e) => setBuyAmount(e.target.value ? Number(e.target.value) : '')}
               placeholder="Enter coins"
               className="w-full bg-[#374151] border border-[#4b5563] rounded-lg py-4 px-4 text-center text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors text-lg"
             />
             <button 
               onClick={handleBuyClick}
               className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 transition-opacity text-white font-bold py-4 px-4 rounded-lg shadow-lg text-lg"
             >
               Buy Coins
             </button>
          </div>
       </div>

       {/* Exchange Section */}
       <div className="w-full max-w-md text-center">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Exchange SwapCoins for Money</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-2">1 SwapCoin = ₹7</p>
          <p className="text-gray-500 dark:text-gray-400 mb-6 font-medium">Exchangeable Coins: {totalCoins} 💰</p>
          
          <div className="space-y-4">
             <input 
               type="number"
               value={exchangeAmount}
               onChange={(e) => setExchangeAmount(e.target.value ? Number(e.target.value) : '')}
               placeholder="Enter coins"
               className="w-full bg-[#374151] border border-[#4b5563] rounded-lg py-4 px-4 text-center text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors text-lg"
             />
             <button 
               onClick={handleExchangeClick}
               className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 transition-opacity text-white font-bold py-4 px-4 rounded-lg shadow-lg text-lg"
             >
               Exchange Coins
             </button>
          </div>
       </div>
       
       <TransactionModal 
        modalStep={modalStep}
        actionType={actionType}
        formAmount={activeAmount}
        cost={cost}
        money={money}
        otp={otp}
        generatedOtp={generatedOtp}
        email={user?.email}
        onClose={() => { setModalStep(null); setActionType(null); }}
        onDetailsSubmit={handleDetailsSubmit}
        onOtpSubmit={handleOtpSubmit}
        setOtp={setOtp}
       />
    </div>
  );
};

export default SwapCoinsPage;