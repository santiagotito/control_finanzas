import React, { useState, useMemo } from 'react';
import { PiggyBank, TrendingDown, LineChart } from 'lucide-react';
import { formatCurrency } from '../../utils/financialUtils';

// Rampa de reparto del plan hacia la libertad financiera.
// Los porcentajes reflejan lo acordado: el fondo se completa en 2 tramos
// ($700->$2,000 y $2,000->$4,000) para que la deuda no quede relegada
// mientras se junta el colchón completo.
const STAGES = [
    {
        id: 'A',
        label: 'Etapa A',
        when: '$700 → $2,000 de fondo',
        fondo: 30,
        deuda: 45,
        inversion: 25
    },
    {
        id: 'B',
        label: 'Etapa B',
        when: '$2,000 → $4,000 de fondo',
        fondo: 15,
        deuda: 55,
        inversion: 30
    },
    {
        id: 'C',
        label: 'Etapa C',
        when: 'Fondo en $4,000, deuda activa',
        fondo: 0,
        deuda: 60,
        inversion: 40
    }
];

const TOTAL_DEUDA_MES = 707.54; // Suma de cuotas activas, se libera al terminar la Etapa C/D

const StageCard = ({ stage, monto }) => {
    const fondoMonto = monto * (stage.fondo / 100);
    const deudaMonto = monto * (stage.deuda / 100);
    const inversionMonto = monto * (stage.inversion / 100);

    return (
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 min-w-0">
            <div className="flex items-baseline justify-between gap-2 mb-3">
                <span className="font-bold text-gray-800 text-sm">{stage.label}</span>
                <span className="text-[11px] text-gray-400 text-right">{stage.when}</span>
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-600">
                        <PiggyBank size={14} className="text-emerald-500" /> Fondo <span className="text-gray-400">({stage.fondo}%)</span>
                    </span>
                    <span className="font-semibold text-gray-800 tabular-nums">{formatCurrency(fondoMonto)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-600">
                        <TrendingDown size={14} className="text-red-500" /> Deuda <span className="text-gray-400">({stage.deuda}%)</span>
                    </span>
                    <span className="font-semibold text-gray-800 tabular-nums">{formatCurrency(deudaMonto)}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-gray-600">
                        <LineChart size={14} className="text-indigo-500" /> Inversión <span className="text-gray-400">({stage.inversion}%)</span>
                    </span>
                    <span className="font-semibold text-gray-800 tabular-nums">{formatCurrency(inversionMonto)}</span>
                </div>
            </div>
        </div>
    );
};

const SavingsSplitSimulator = () => {
    const [input, setInput] = useState('300');
    const monto = useMemo(() => {
        const v = parseFloat(input);
        return isNaN(v) || v < 0 ? 0 : v;
    }, [input]);

    return (
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-1">
                <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
                    <LineChart size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-gray-800 text-sm">Simulador de reparto</h3>
                    <p className="text-xs text-gray-400">Cuánto va a fondo, deuda e inversión en cada etapa del plan</p>
                </div>
            </div>

            <div className="mt-4 mb-4">
                <label className="block text-xs font-medium text-gray-500 mb-1">Sobrante mensual a repartir</label>
                <div className="relative max-w-[200px]">
                    <span className="absolute left-3 top-2.5 text-gray-400">$</span>
                    <input
                        type="number"
                        min="0"
                        step="10"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        className="w-full pl-7 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                        placeholder="300"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {STAGES.map(stage => (
                    <StageCard key={stage.id} stage={stage} monto={monto} />
                ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="flex items-start gap-2 text-xs text-gray-500">
                    <span className="font-bold text-gray-700 shrink-0">Etapa D — deudas liquidadas:</span>
                    <span>se liberan {formatCurrency(TOTAL_DEUDA_MES)}/mes de cuotas que hoy son gasto fijo. Ese monto se suma solo al sobrante disponible; el reparto final entre fondo ampliado e inversión todavía no está definido.</span>
                </div>
            </div>
        </div>
    );
};

export default SavingsSplitSimulator;
