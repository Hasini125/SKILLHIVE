import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const ResetPasswordPage: React.FC = () => {
    const location = useLocation();
    const [email, setEmail] = useState(location.state?.email || '');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would handle the password reset logic here
        console.log(`Password reset requested for: ${email}`);
        setSubmitted(true);
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-6">
                <div className="text-center">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-white">Reset Password</h2>
                    {!submitted && <p className="text-gray-500 dark:text-gray-400 mt-2">Enter your email and we'll send you a reset link</p>}
                </div>

                {submitted ? (
                    <div className="text-center">
                        <p className="text-green-600 dark:text-green-400 text-lg">
                            <i className="fas fa-check-circle mr-2"></i>
                            If an account with that email exists, a reset link has been sent.
                        </p>
                    </div>
                ) : (
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label className="text-sm font-bold text-gray-600 dark:text-gray-300 block">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg mt-1 focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700"
                                placeholder="you@example.com"
                            />
                        </div>
                        <div>
                            <button
                                type="submit"
                                className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg"
                            >
                                Send Reset Link
                            </button>
                        </div>
                    </form>
                )}

                <div className="text-center">
                    <Link to="/login" className="text-sm text-purple-600 hover:underline">
                        <i className="fas fa-arrow-left mr-1"></i>
                        Back to sign in
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ResetPasswordPage;
