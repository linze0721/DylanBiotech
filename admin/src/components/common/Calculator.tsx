import { useState, useRef, useEffect } from 'react';
import { FiX, FiPercent, FiTrendingUp, FiDollarSign, FiGrid, FiMaximize2 } from 'react-icons/fi';
import { Button } from '@dylan/ui';
import { motion, useDragControls } from 'framer-motion';

interface CalculatorProps {
    onClose: () => void;
}

type Mode = 'general' | 'margin' | 'discount' | 'tax';

export default function Calculator({ onClose }: CalculatorProps) {
    const [mode, setMode] = useState<Mode>('general');
    const dragControls = useDragControls();

    // Resize Logic
    const [size, setSize] = useState({ width: 320, height: 450 });
    const isResizing = useRef(false);

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isResizing.current) return;
            setSize(prev => ({
                width: Math.max(300, prev.width + e.movementX),
                height: Math.max(400, prev.height + e.movementY)
            }));
        };

        const handleMouseUp = () => {
            isResizing.current = false;
            document.body.style.cursor = 'default';
        };

        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const startResize = (e: React.MouseEvent) => {
        e.preventDefault();
        isResizing.current = true;
        document.body.style.cursor = 'se-resize';
    };

    const renderHeader = () => (
        <div
            className="bg-surface px-4 py-3 border-b border-border-subtle flex items-center justify-between cursor-move select-none"
            onPointerDown={(e) => dragControls.start(e)}
        >
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
                <span className="pointer-events-none">
                    {mode === 'general' && '🧮 Calculator'}
                    {mode === 'margin' && '📈 Profit Margin'}
                    {mode === 'discount' && '🏷️ Discount'}
                    {mode === 'tax' && '🏛️ Tax (GST/VAT)'}
                </span>
            </h3>
            <div className="flex items-center gap-1" onPointerDown={(e) => e.stopPropagation()}>
                <Button
                    variant="ghost"
                    onClick={onClose}
                    className="p-1 hover:bg-surface-highlight rounded-full text-text-secondary transition-colors min-h-0 h-auto"
                >
                    <FiX />
                </Button>
            </div>
        </div>
    );

    const renderTabs = () => (
        <div className="flex border-b border-border-subtle bg-surface flex-none">
            <Button
                variant="ghost"
                onClick={() => setMode('general')}
                className={`flex-1 py-2 text-xs font-medium flex-col items-center gap-1 transition-colors min-h-0 h-auto rounded-none border-none ${mode === 'general' ? 'text-primary bg-primary/10' : 'text-text-secondary hover:bg-surface-highlight'}`}
                title="Standard Calculator"
            >
                <FiGrid className="text-lg" />
                <span className="block mt-1">Calc</span>
            </Button>
            <Button
                variant="ghost"
                onClick={() => setMode('margin')}
                className={`flex-1 py-2 text-xs font-medium flex-col items-center gap-1 transition-colors min-h-0 h-auto rounded-none border-none ${mode === 'margin' ? 'text-green-600 bg-green-50 dark:bg-green-900/20 dark:text-green-400' : 'text-text-secondary hover:bg-surface-highlight'}`}
                title="Profit Margin"
            >
                <FiTrendingUp className="text-lg" />
                <span className="block mt-1">Margin</span>
            </Button>
            <Button
                variant="ghost"
                onClick={() => setMode('discount')}
                className={`flex-1 py-2 text-xs font-medium flex-col items-center gap-1 transition-colors min-h-0 h-auto rounded-none border-none ${mode === 'discount' ? 'text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400' : 'text-text-secondary hover:bg-surface-highlight'}`}
                title="Discount"
            >
                <FiPercent className="text-lg" />
                <span className="block mt-1">Disc</span>
            </Button>
            <Button
                variant="ghost"
                onClick={() => setMode('tax')}
                className={`flex-1 py-2 text-xs font-medium flex-col items-center gap-1 transition-colors min-h-0 h-auto rounded-none border-none ${mode === 'tax' ? 'text-orange-600 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-400' : 'text-text-secondary hover:bg-surface-highlight'}`}
                title="Tax"
            >
                <FiDollarSign className="text-lg" />
                <span className="block mt-1">Tax</span>
            </Button>
        </div>
    );

    return (
        <motion.div
            drag
            dragListener={false}
            dragControls={dragControls}
            dragMomentum={false}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed top-20 right-20 z-50 shadow-2xl rounded-2xl overflow-hidden border border-border-subtle bg-surface flex flex-col"
            style={{ width: size.width, height: size.height }}
        >
            {renderHeader()}
            {renderTabs()}

            <div className="flex-1 bg-surface overflow-hidden relative flex flex-col">
                {mode === 'general' && <GeneralCalculator />}
                {mode === 'margin' && <MarginCalculator />}
                {mode === 'discount' && <DiscountCalculator />}
                {mode === 'tax' && <TaxCalculator />}
            </div>

            {/* Resize Handle */}
            <div
                className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize flex items-end justify-end p-1 z-10 hover:bg-surface-highlight"
                onMouseDown={startResize}
            >
                <FiMaximize2 className="text-text-secondary rotate-90 text-xs" />
            </div>
        </motion.div>
    );
}

// --- Sub Components ---

function GeneralCalculator() {
    const [display, setDisplay] = useState('0');
    const [equation, setEquation] = useState('');

    const handleNumber = (num: string) => {
        setDisplay(prev => prev === '0' || prev === 'Error' ? num : prev + num);
    };

    const handleOperator = (op: string) => {
        setEquation(display + ' ' + op + ' ');
        setDisplay('0');
    };

    const handleEqual = () => {
        try {

            const result = eval(equation + display);
            setDisplay(String(result));
            setEquation('');
        } catch (err) {
            setDisplay('Error');
            setEquation('');
        }
    };

    const handleClear = () => {
        setDisplay('0');
        setEquation('');
    };

    const handleDelete = () => {
        setDisplay(prev => {
            if (prev.length === 1 || prev === 'Error') return '0';
            return prev.slice(0, -1);
        });
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const key = e.key;

            if (/\d/.test(key)) {
                handleNumber(key);
            } else if (key === '.') {
                handleNumber('.');
            } else if (['+', '-', '*', '/'].includes(key)) {
                handleOperator(key);
            } else if (key === 'Enter' || key === '=') {
                e.preventDefault(); // Prevent form submission if applicable
                handleEqual();
            } else if (key === 'Backspace') {
                handleDelete();
            } else if (key === 'Escape') {
                handleClear();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [display, equation]); // Dependencies are important here because handle functions rely on state? Currently defined inside component.
    // Wait, the handle functions (handleNumber, handleOperator, etc.) depend on state (display, equation) via closure if they utilize 'prev'.
    // `handleNumber` uses setDisplay(prev => ...), so it's safe.
    // `handleOperator` uses `display` state directly: `setEquation(display + ...)` -> THIS IS A CLOSURE STALE DATE ISSUE.
    // `handleEqual` uses `equation` and `display` directly.

    // To fix stale closures without adding massive dependencies lists that re-bind the event listener on every keystroke (which is okay but might be jittery),
    // it's better to use refs or functional updates. 
    // However, for this simple calculator, re-binding on state change is generally acceptable performance-wise. 
    // Let's add [display, equation] to the dependency array.

    const buttons = [
        { label: 'C', onClick: handleClear, className: 'col-span-1 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40' },
        { label: 'DEL', onClick: handleDelete, className: 'col-span-1 bg-surface-highlight text-text-secondary hover:bg-border-subtle' },
        { label: '%', onClick: () => handleOperator('%'), className: 'bg-surface-highlight text-text-secondary hover:bg-border-subtle' },
        { label: '/', onClick: () => handleOperator('/'), className: 'bg-primary/10 text-primary hover:bg-primary/20 font-bold' },

        { label: '7', onClick: () => handleNumber('7'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '8', onClick: () => handleNumber('8'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '9', onClick: () => handleNumber('9'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '×', onClick: () => handleOperator('*'), className: 'bg-primary/10 text-primary hover:bg-primary/20 font-bold' },

        { label: '4', onClick: () => handleNumber('4'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '5', onClick: () => handleNumber('5'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '6', onClick: () => handleNumber('6'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '-', onClick: () => handleOperator('-'), className: 'bg-primary/10 text-primary hover:bg-primary/20 font-bold' },

        { label: '1', onClick: () => handleNumber('1'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '2', onClick: () => handleNumber('2'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '3', onClick: () => handleNumber('3'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '+', onClick: () => handleOperator('+'), className: 'bg-primary/10 text-primary hover:bg-primary/20 font-bold' },

        { label: '0', onClick: () => handleNumber('0'), className: 'col-span-2 bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '.', onClick: () => handleNumber('.'), className: 'bg-surface text-text-primary hover:bg-surface-highlight border border-border-subtle' },
        { label: '=', onClick: handleEqual, className: 'bg-primary text-white hover:bg-primary/90 font-bold' },
    ];

    return (
        <div className="flex flex-col h-full">
            <div className="p-4 bg-surface-highlight border-b border-border-subtle flex-none">
                <div className="text-right text-xs text-text-secondary h-5 font-mono">{equation}</div>
                <div className="text-right text-3xl font-mono text-text-primary font-bold truncate tracking-wider">
                    {display}
                </div>
            </div>
            <div className="p-4 grid grid-cols-4 gap-2 flex-1 overflow-auto bg-surface">
                {buttons.map((btn, idx) => (
                    <Button
                        key={idx}
                        variant="ghost"
                        onClick={btn.onClick}
                        className={`rounded-lg text-lg font-medium transition-all active:scale-95 flex items-center justify-center shadow-sm min-h-0 h-auto font-sans p-0 m-0 ${btn.className}`}
                    >
                        {btn.label}
                    </Button>
                ))}
            </div>
        </div>
    );
}

function MarginCalculator() {
    const [cost, setCost] = useState('');
    const [price, setPrice] = useState('');

    const costNum = parseFloat(cost) || 0;
    const priceNum = parseFloat(price) || 0;
    const profit = priceNum - costNum;
    const margin = priceNum > 0 ? (profit / priceNum) * 100 : 0;
    const markup = costNum > 0 ? (profit / costNum) * 100 : 0;

    return (
        <div className="p-5 flex flex-col h-full space-y-4 overflow-auto bg-surface">
            {/* Inputs */}
            <div className="space-y-3 flex-none">
                <div>
                    <label className="text-xs font-semibold text-text-secondary uppercase">Cost Price</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">₹</span>
                        <input
                            type="number"
                            className="w-full pl-7 pr-3 py-2 bg-surface border border-border-subtle rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                            value={cost}
                            onChange={e => setCost(e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                </div>
                <div>
                    <label className="text-xs font-semibold text-text-secondary uppercase">Selling Price</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">₹</span>
                        <input
                            type="number"
                            className="w-full pl-7 pr-3 py-2 bg-surface border border-border-subtle rounded-lg text-text-primary focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="grid grid-cols-2 gap-3 mt-4 flex-none">
                <div className={`p-3 rounded-xl border ${profit >= 0 ? 'bg-green-50 border-green-100 dark:bg-green-900/20 dark:border-green-800' : 'bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800'}`}>
                    <div className="text-xs text-text-secondary">Profit</div>
                    <div className={`text-lg font-bold ${profit >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        ₹{profit.toFixed(2)}
                    </div>
                </div>
                <div className="p-3 bg-surface-highlight rounded-xl border border-border-subtle">
                    <div className="text-xs text-text-secondary">Margin</div>
                    <div className="text-lg font-bold text-text-primary">
                        {margin.toFixed(1)}%
                    </div>
                </div>
            </div>

            <div className="text-xs text-center text-text-secondary pt-2 flex-none">
                Markup: {markup.toFixed(1)}%
            </div>
        </div>
    )
}

function DiscountCalculator() {
    const [price, setPrice] = useState('');
    const [discount, setDiscount] = useState('');

    const priceNum = parseFloat(price) || 0;
    const discountNum = parseFloat(discount) || 0;
    const savings = (priceNum * discountNum) / 100;
    const finalPrice = priceNum - savings;

    return (
        <div className="p-5 flex flex-col h-full space-y-4 overflow-auto bg-surface">
            {/* Inputs */}
            <div className="space-y-3">
                <div>
                    <label className="text-xs font-semibold text-text-secondary uppercase">Original Price</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">₹</span>
                        <input
                            type="number"
                            className="w-full pl-7 pr-3 py-2 bg-surface text-text-primary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                </div>
                <div>
                    <label className="text-xs font-semibold text-text-secondary uppercase">Discount (%)</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">%</span>
                        <input
                            type="number"
                            className="w-full pl-7 pr-3 py-2 bg-surface text-text-primary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                            value={discount}
                            onChange={e => setDiscount(e.target.value)}
                            placeholder="0"
                        />
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800 text-center">
                <div className="text-sm text-blue-600 dark:text-blue-400 mb-1">Final Price</div>
                <div className="text-3xl font-bold text-blue-700 dark:text-blue-300">₹{finalPrice.toFixed(2)}</div>
                <div className="text-xs text-blue-500 dark:text-blue-200 mt-2">
                    You save ₹{savings.toFixed(2)}
                </div>
            </div>
        </div>
    )
}

function TaxCalculator() {
    const [price, setPrice] = useState('');
    const [taxRate, setTaxRate] = useState('18');
    const [isInclusive, setIsInclusive] = useState(false);

    const priceNum = parseFloat(price) || 0;
    const taxRateNum = parseFloat(taxRate) || 0;

    let taxAmount = 0;
    let netPrice = 0;
    let totalPrice = 0;

    if (isInclusive) {
        // Price includes tax: Price = Net * (1 + rate/100)
        // Net = Price / (1 + rate/100)
        totalPrice = priceNum;
        netPrice = priceNum / (1 + taxRateNum / 100);
        taxAmount = totalPrice - netPrice;
    } else {
        // Price is exclusive
        netPrice = priceNum;
        taxAmount = (priceNum * taxRateNum) / 100;
        totalPrice = netPrice + taxAmount;
    }

    return (
        <div className="p-5 flex flex-col h-full space-y-4 overflow-auto bg-surface">
            {/* Inputs */}
            <div className="space-y-3">
                <div>
                    <label className="text-xs font-semibold text-text-secondary uppercase">Amount</label>
                    <div className="relative mt-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">₹</span>
                        <input
                            type="number"
                            className="w-full pl-7 pr-3 py-2 bg-surface text-text-primary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            value={price}
                            onChange={e => setPrice(e.target.value)}
                            placeholder="0.00"
                        />
                    </div>
                </div>
                <div className="flex gap-3">
                    <div className="flex-1">
                        <label className="text-xs font-semibold text-text-secondary uppercase">Tax Rate (%)</label>
                        <input
                            type="number"
                            className="w-full px-3 py-2 mt-1 bg-surface text-text-primary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500"
                            value={taxRate}
                            onChange={e => setTaxRate(e.target.value)}
                        />
                    </div>
                    <div className="flex-1 flex items-end">
                        <Button
                            variant="ghost"
                            onClick={() => setIsInclusive(!isInclusive)}
                            className={`w-full py-2 px-1 text-sm rounded-lg border transition-colors min-h-0 h-auto ${isInclusive ? 'bg-orange-100 border-orange-200 text-orange-700 dark:bg-orange-900/20 dark:border-orange-800 dark:text-orange-400' : 'bg-surface border-border-subtle text-text-secondary'}`}
                        >
                            {isInclusive ? 'Tax Inclusive' : 'Tax Exclusive'}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="mt-2 space-y-2">
                <div className="flex justify-between items-center text-sm p-2">
                    <span className="text-text-secondary">Net Amount</span>
                    <span className="font-medium text-text-primary">₹{netPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm p-2 bg-orange-50/50 dark:bg-orange-900/10 rounded-lg">
                    <span className="text-orange-600 dark:text-orange-400">Tax ({taxRate}%)</span>
                    <span className="font-medium text-orange-700 dark:text-orange-300">+ ₹{taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl shadow-lg shadow-border-subtle">
                    <span className="font-medium">Total</span>
                    <span className="text-xl font-bold">₹{totalPrice.toFixed(2)}</span>
                </div>
            </div>
        </div>
    )
}
