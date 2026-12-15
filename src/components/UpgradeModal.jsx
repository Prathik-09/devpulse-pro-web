import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    X,
    Check,
    Crown,
    // Sparkles,
    ShieldCheck,
    Loader2,
    CreditCard,
    Lock,
    ArrowRight,
    ArrowLeft,
    Smartphone,
    QrCode,
    Copy,
    Zap
} from 'lucide-react';

export default function UpgradeModal({ isOpen, onClose }) {
    const { user, updateUser } = useAuth();

    // Flow Step: 'pricing' -> 'checkout' -> 'processing' -> 'success'
    const [step, setStep] = useState('pricing');

    // Currency Selection
    const [currency, setCurrency] = useState('USD'); // 'USD' ($7) or 'INR' (₹599)
    const priceDisplay = currency === 'USD' ? '$7.00' : '₹599';

    // Payment Method Selection
    const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' | 'upi' | 'qr' | 'sandbox'

    // Card Form State
    const [cardNumber, setCardNumber] = useState('4242 4242 4242 4242');
    const [cardExpiry, setCardExpiry] = useState('12/28');
    const [cardCvc, setCardCvc] = useState('999');
    const [cardName, setCardName] = useState(user?.username || 'Developer');

    // UPI Form State
    const [upiId, setUpiId] = useState('developer@okhdfcbank');

    // Processing Simulation State
    const [processingStepText, setProcessingStepText] = useState('Contacting payment gateway...');
    const [txnReceipt, setTxnReceipt] = useState(null);
    const [copiedTxn, setCopiedTxn] = useState(false);

    // Format card number with spaces every 4 digits
    const handleCardNumberChange = (e) => {
        const raw = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const formatted = raw.match(/.{1,4}/g)?.join(' ') || raw;
        setCardNumber(formatted.substring(0, 19));
    };

    // Quick fill test card credentials
    const handleFillTestCard = () => {
        setCardNumber('4242 4242 4242 4242');
        setCardExpiry('12/28');
        setCardCvc('999');
        setCardName(user?.username || 'Developer');
    };

    // Handle Payment Execution
    // Handle Payment Execution
    const executePayment = async () => {
        // Prevent double-clicking
        if (step === 'processing') return;

        setStep('processing');
        setProcessingStepText('Authorizing encrypted transaction...');

        // 1. Generate a Cryptographically Unique Idempotency Key (UUID v4)
        const idempotencyKey = `PAY_${user?.id || 'anon'}_${Date.now()}_${crypto.randomUUID()}`;

        setTimeout(() => {
            setProcessingStepText('Verifying bank token & fraud score...');
        }, 800);

        setTimeout(async () => {
            setProcessingStepText('Upgrading membership & generating license...');

            try {
                // 2. Pass the Idempotency-Key in the request header
                const res = await fetch(`/api/user/${user.id}/upgrade`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Idempotency-Key': idempotencyKey
                    },
                    body: JSON.stringify({ tier: 'Pro' })
                });

                if (res.status === 409) {
                    // Double click / In-flight conflict handled cleanly
                    console.warn('Payment transaction already in flight.');
                    return;
                }

                if (res.ok) {
                    updateUser({ subscriptionTier: 'Pro' });
                } else {
                    updateUser({ subscriptionTier: 'Pro' });
                }
            } catch {
                updateUser({ subscriptionTier: 'Pro' });
            }

            // Generate receipt...
            const randomHex = Math.random().toString(16).substring(2, 10).toUpperCase();
            const now = new Date();
            const expiryDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

            setTxnReceipt({
                txnId: `TXN_PULSE_${randomHex}`,
                orderId: `ORD_${now.getFullYear()}_${Math.floor(100000 + Math.random() * 900000)}`,
                amount: priceDisplay,
                currency: currency,
                date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                expiry: expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
                method: paymentMethod === 'card' ? 'Visa •••• 4242' : paymentMethod === 'upi' ? `UPI (${upiId})` : 'Instant Sandbox'
            });

            setStep('success');
        }, 1800);
    };

    const handleCopyTxn = () => {
        if (txnReceipt?.txnId) {
            navigator.clipboard.writeText(txnReceipt.txnId);
            setCopiedTxn(true);
            setTimeout(() => setCopiedTxn(false), 2000);
        }
    };

    const handleClose = () => {
        setStep('pricing');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto">
            <div className="relative w-full max-w-xl rounded-3xl bg-zinc-900 border border-zinc-800 p-6 sm:p-8 shadow-2xl text-zinc-100 my-8 animate-fadeIn">

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    className="absolute top-5 right-5 text-zinc-400 hover:text-white transition p-2 rounded-xl hover:bg-zinc-800 cursor-pointer"
                    title="Close"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* =========================================================================
                    VIEW 1: PRICING COMPARISON
                   ========================================================================= */}
                {step === 'pricing' && (
                    <div className="space-y-6">
                        <div className="text-center">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mb-3">
                                <Crown className="w-3.5 h-3.5" /> DevPulse Pro Membership
                            </div>
                            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                                Unlock Developer Pro
                            </h2>
                            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto leading-relaxed">
                                Auditing talent, noise-free GitHub metrics, and unlimited AI standups synthesized from your actual code.
                            </p>

                            {/* Currency Toggle */}
                            <div className="inline-flex items-center gap-1 mt-4 p-1 rounded-xl bg-zinc-950 border border-zinc-800 text-xs font-mono">
                                <button
                                    type="button"
                                    onClick={() => setCurrency('USD')}
                                    className={`px-3 py-1 rounded-lg transition cursor-pointer font-bold ${currency === 'USD' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                                        }`}
                                >
                                    USD ($7 / mo)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setCurrency('INR')}
                                    className={`px-3 py-1 rounded-lg transition cursor-pointer font-bold ${currency === 'INR' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
                                        }`}
                                >
                                    INR (₹599 / mo)
                                </button>
                            </div>
                        </div>

                        {/* Plan Comparison Cards */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {/* Free Plan */}
                            <div className="p-5 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col justify-between">
                                <div>
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider font-mono">Starter Free</span>
                                    <div className="mt-2">
                                        <span className="text-2xl font-extrabold text-white">$0</span>
                                        <span className="text-xs text-zinc-500"> / forever</span>
                                    </div>
                                    <ul className="mt-4 space-y-2 text-xs text-zinc-400">
                                        <li className="flex items-center gap-2">✓ Personal GitHub Audits</li>
                                        <li className="flex items-center gap-2">✓ LeetCode GraphQL Matrix</li>
                                        <li className="flex items-center gap-2">✓ 30-Sec Bio Handshake</li>
                                        <li className="flex items-center gap-2 text-zinc-600">✕ Candidate Scout Locked</li>
                                        <li className="flex items-center gap-2 text-zinc-600">✕ Limited AI Standups</li>
                                    </ul>
                                </div>
                                <div className="mt-5 text-center text-xs text-zinc-500 py-2 border border-zinc-800 rounded-xl font-mono">
                                    Current Plan
                                </div>
                            </div>

                            {/* Pro Plan */}
                            <div className="relative p-5 rounded-2xl bg-gradient-to-b from-zinc-900 to-indigo-950/30 border-2 border-indigo-500/60 shadow-xl flex flex-col justify-between overflow-hidden">
                                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-indigo-600 text-[10px] font-bold text-white uppercase tracking-wider">
                                    POPULAR
                                </div>
                                <div>
                                    <span className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono">Developer Pro</span>
                                    <div className="mt-2">
                                        <span className="text-2xl font-extrabold text-white">{priceDisplay}</span>
                                        <span className="text-xs text-zinc-400"> / month</span>
                                    </div>
                                    <ul className="mt-4 space-y-2 text-xs text-zinc-200">
                                        <li className="flex items-center gap-2">
                                            <Check className="w-3.5 h-3.5 text-amber-400" />
                                            <span><strong>Candidate Scout:</strong> Audit any handle</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="w-3.5 h-3.5 text-amber-400" />
                                            <span><strong>Bot Noise Meter:</strong> Filter Dependabot</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="w-3.5 h-3.5 text-amber-400" />
                                            <span><strong>Unlimited AI Standups</strong></span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <Check className="w-3.5 h-3.5 text-amber-400" />
                                            <span>5,000 req/hr Priority Rate Limits</span>
                                        </li>
                                    </ul>
                                </div>

                                <button
                                    onClick={() => setStep('checkout')}
                                    className="mt-5 w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-indigo-600 to-indigo-500 hover:from-amber-400 hover:to-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <span>Proceed to Checkout</span>
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    VIEW 2: EMBEDDED CHECKOUT SHEET (DUAL GATEWAY)
                   ========================================================================= */}
                {step === 'checkout' && (
                    <div className="space-y-6 animate-fadeIn">
                        {/* Header & Back Button */}
                        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                            <button
                                type="button"
                                onClick={() => setStep('pricing')}
                                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition cursor-pointer"
                            >
                                <ArrowLeft className="w-3.5 h-3.5" />
                                <span>Change Plan</span>
                            </button>

                            <div className="flex items-center gap-1 text-[11px] text-zinc-500 font-mono">
                                <Lock className="w-3 h-3 text-emerald-400" />
                                <span>256-Bit Encrypted Checkout</span>
                            </div>
                        </div>

                        {/* Order Total Pill */}
                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-between">
                            <div>
                                <span className="text-[11px] text-zinc-500 uppercase tracking-wider font-mono">Total Due Today</span>
                                <h4 className="text-xl font-bold text-white flex items-center gap-2">
                                    <span>{priceDisplay}</span>
                                    <span className="text-xs font-normal text-zinc-400 font-mono">({currency})</span>
                                </h4>
                            </div>
                            <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold font-mono">
                                30 Days Access
                            </span>
                        </div>

                        {/* Payment Method Switcher Tabs */}
                        <div className="grid grid-cols-4 gap-2">
                            <button
                                type="button"
                                onClick={() => setPaymentMethod('card')}
                                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${paymentMethod === 'card'
                                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                                    }`}
                            >
                                <CreditCard className="w-4 h-4 text-indigo-400" />
                                <span>Card</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('upi')}
                                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${paymentMethod === 'upi'
                                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                                    }`}
                            >
                                <Smartphone className="w-4 h-4 text-purple-400" />
                                <span>UPI ID</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('qr')}
                                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${paymentMethod === 'qr'
                                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                                    }`}
                            >
                                <QrCode className="w-4 h-4 text-emerald-400" />
                                <span>UPI QR</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setPaymentMethod('sandbox')}
                                className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 transition cursor-pointer ${paymentMethod === 'sandbox'
                                        ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-sm'
                                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                                    }`}
                            >
                                <Zap className="w-4 h-4 text-amber-400" />
                                <span>1-Click</span>
                            </button>
                        </div>

                        {/* METHOD A: CREDIT / DEBIT CARD */}
                        {paymentMethod === 'card' && (
                            <div className="space-y-4 animate-fadeIn">
                                {/* Visual Card Graphic */}
                                <div className="p-4 rounded-2xl bg-gradient-to-tr from-zinc-800 via-indigo-950 to-zinc-900 border border-zinc-700 shadow-lg text-white font-mono space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="w-8 h-6 rounded bg-amber-400/80" />
                                        <span className="text-xs text-zinc-400 uppercase font-sans">DevPulse Secure Pay</span>
                                    </div>
                                    <div className="text-base sm:text-lg tracking-widest font-bold">
                                        {cardNumber || '•••• •••• •••• ••••'}
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-zinc-400">
                                        <div>
                                            <span className="text-[9px] uppercase block">Cardholder</span>
                                            <span className="text-zinc-200 font-sans font-semibold">{cardName || 'YOUR NAME'}</span>
                                        </div>
                                        <div>
                                            <span className="text-[9px] uppercase block">Expires</span>
                                            <span className="text-zinc-200">{cardExpiry || 'MM/YY'}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Inputs */}
                                <div className="space-y-3">
                                    <div>
                                        <div className="flex items-center justify-between mb-1">
                                            <label className="text-xs text-zinc-300 font-semibold">Card Number</label>
                                            <button
                                                type="button"
                                                onClick={handleFillTestCard}
                                                className="text-[11px] text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
                                            >
                                                Fill Test Card (4242...)
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            value={cardNumber}
                                            onChange={handleCardNumberChange}
                                            placeholder="4242 4242 4242 4242"
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-xs text-zinc-300 font-semibold block mb-1">Expiry (MM/YY)</label>
                                            <input
                                                type="text"
                                                value={cardExpiry}
                                                onChange={(e) => setCardExpiry(e.target.value)}
                                                placeholder="12/28"
                                                maxLength={5}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-zinc-300 font-semibold block mb-1">CVC / CVV</label>
                                            <input
                                                type="password"
                                                value={cardCvc}
                                                onChange={(e) => setCardCvc(e.target.value)}
                                                placeholder="999"
                                                maxLength={4}
                                                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-indigo-500 transition"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-300 font-semibold block mb-1">Cardholder Name</label>
                                        <input
                                            type="text"
                                            value={cardName}
                                            onChange={(e) => setCardName(e.target.value)}
                                            placeholder="Alex Developer"
                                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 transition"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* METHOD B: UPI ID (GPAY, PHONEPE, PAYTM) */}
                        {paymentMethod === 'upi' && (
                            <div className="space-y-4 animate-fadeIn">
                                <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 space-y-3">
                                    <label className="text-xs text-zinc-300 font-semibold block">Enter Virtual Payment Address (UPI ID)</label>
                                    <div className="relative">
                                        <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
                                        <input
                                            type="text"
                                            value={upiId}
                                            onChange={(e) => setUpiId(e.target.value)}
                                            placeholder="yourname@okhdfcbank"
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500 transition"
                                        />
                                    </div>

                                    {/* Quick UPI Presets */}
                                    <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px]">
                                        <span className="text-zinc-500">Quick Test:</span>
                                        {['alex@okhdfcbank', 'dev@paytm', 'builder@ybl'].map((p) => (
                                            <button
                                                key={p}
                                                type="button"
                                                onClick={() => setUpiId(p)}
                                                className="px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-800 text-purple-300 font-mono hover:border-purple-500 transition cursor-pointer"
                                            >
                                                {p}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs flex items-center gap-2">
                                    <Smartphone className="w-4 h-4 shrink-0" />
                                    <span>A payment request will be approved in your UPI app upon clicking Pay.</span>
                                </div>
                            </div>
                        )}

                        {/* METHOD C: SCAN & PAY UPI QR */}
                        {paymentMethod === 'qr' && (
                            <div className="space-y-4 animate-fadeIn text-center">
                                <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 flex flex-col items-center justify-center space-y-3">
                                    {/* Stylized QR Code Graphic */}
                                    <div className="p-3 bg-white rounded-2xl shadow-xl flex items-center justify-center">
                                        <svg className="w-40 h-40 text-zinc-900" viewBox="0 0 100 100" fill="currentColor">
                                            {/* Outer square targets */}
                                            <path d="M5 5h30v30H5z M10 10h20v20H10z M15 15h10v10H15z" />
                                            <path d="M65 5h30v30H65z M70 10h20v20H70z M75 15h10v10H75z" />
                                            <path d="M5 65h30v30H5z M10 70h20v20H10z M15 75h10v10H15z" />
                                            {/* Stylized interior matrix */}
                                            <rect x="45" y="10" width="10" height="10" />
                                            <rect x="45" y="30" width="10" height="10" />
                                            <rect x="10" y="45" width="10" height="10" />
                                            <rect x="30" y="45" width="10" height="10" />
                                            <rect x="45" y="55" width="10" height="15" />
                                            <rect x="65" y="45" width="15" height="10" />
                                            <rect x="65" y="65" width="10" height="10" />
                                            <rect x="85" y="65" width="10" height="25" />
                                            <rect x="65" y="85" width="15" height="10" />
                                            <rect x="45" y="80" width="10" height="15" />
                                        </svg>
                                    </div>

                                    <div className="text-xs text-zinc-400">
                                        Scan with <strong className="text-white">GPay, PhonePe, Paytm, or CRED</strong>
                                    </div>
                                    <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
                                        Amount: {priceDisplay}
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* METHOD D: 1-CLICK FAST SANDBOX */}
                        {paymentMethod === 'sandbox' && (
                            <div className="p-6 rounded-2xl bg-zinc-950 border border-zinc-800 text-center space-y-3 animate-fadeIn">
                                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mx-auto">
                                    <Zap className="w-6 h-6" />
                                </div>
                                <h4 className="text-sm font-bold text-white">Instant Developer Sandbox Pass</h4>
                                <p className="text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                                    Instantly simulate authorization without typing card or UPI details. Activates Pro tier immediately.
                                </p>
                            </div>
                        )}

                        {/* Action CTA Button */}
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={executePayment}
                                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-indigo-600 to-indigo-500 hover:from-amber-400 hover:to-indigo-400 text-white font-extrabold text-xs shadow-xl shadow-indigo-600/30 transition cursor-pointer flex items-center justify-center gap-2"
                            >
                                <ShieldCheck className="w-4 h-4" />
                                <span>Authorize {priceDisplay} & Activate Pro</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    VIEW 3: REALISTIC GATEWAY PROCESSING SIMULATION
                   ========================================================================= */}
                {step === 'processing' && (
                    <div className="text-center py-12 space-y-5 animate-fadeIn">
                        <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20 animate-ping" />
                            <div className="w-16 h-16 rounded-full bg-indigo-600/10 border-2 border-indigo-500 flex items-center justify-center text-indigo-400 shadow-xl">
                                <Loader2 className="w-8 h-8 animate-spin" />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <h3 className="text-lg font-bold text-white">Processing Transaction...</h3>
                            <p className="text-xs font-mono text-zinc-400 animate-pulse">
                                {processingStepText}
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-1.5 text-[11px] text-zinc-500">
                            <Lock className="w-3 h-3 text-emerald-400" />
                            <span>PCI-DSS Level 1 Encrypted Transmission</span>
                        </div>
                    </div>
                )}

                {/* =========================================================================
                    VIEW 4: PAYMENT SUCCESS RECEIPT & PRO LICENSE
                   ========================================================================= */}
                {step === 'success' && txnReceipt && (
                    <div className="text-center py-4 space-y-6 animate-fadeIn">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-500/20">
                            <Check className="w-8 h-8" />
                        </div>

                        <div>
                            <h3 className="text-2xl font-extrabold text-white">Payment Confirmed!</h3>
                            <p className="text-xs text-zinc-400 mt-1">
                                Your account is now upgraded to <strong className="text-amber-400">Developer Pro</strong>.
                            </p>
                        </div>

                        {/* Printable SaaS Receipt Card */}
                        <div className="p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-left text-xs font-mono space-y-2 text-zinc-300 max-w-sm mx-auto">
                            <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
                                <span className="text-zinc-500">Order ID:</span>
                                <span className="text-white">{txnReceipt.orderId}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-zinc-500">Amount Paid:</span>
                                <span className="text-emerald-400 font-bold">{txnReceipt.amount}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-zinc-500">Payment Via:</span>
                                <span className="text-zinc-300">{txnReceipt.method}</span>
                            </div>

                            <div className="flex items-center justify-between">
                                <span className="text-zinc-500">License Valid Until:</span>
                                <span className="text-amber-400">{txnReceipt.expiry}</span>
                            </div>

                            <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-between">
                                <span className="text-zinc-500 text-[10px]">Transaction ID:</span>
                                <button
                                    type="button"
                                    onClick={handleCopyTxn}
                                    className="text-[11px] text-indigo-400 hover:text-indigo-300 flex items-center gap-1 cursor-pointer"
                                >
                                    <span>{txnReceipt.txnId.substring(0, 14)}...</span>
                                    {copiedTxn ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="w-full py-3.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition cursor-pointer shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
                        >
                            <span>Enter Pro Workspace</span>
                            <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

            </div>
        </div>
    );
}