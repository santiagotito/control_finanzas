import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, CreditCard } from 'lucide-react';
import { useSmartInsights } from '../../hooks/useSmartInsights';

/**
 * Recurso del Panel Principal: sugiere qué tarjeta de crédito usar hoy
 * según la fecha de corte de cada una, para maximizar el plazo antes
 * de que la compra entre en el estado de cuenta a pagar.
 * Reutiliza el mismo cálculo (useSmartInsights) que ya se usa en
 * Alertas de Pago, para mantener una sola fuente de verdad.
 */
const TodayCardSuggestion = () => {
    const { cardInsights } = useSmartInsights();

    if (!cardInsights) return null; // Sin tarjetas de crédito configuradas

    const { recommended, topCards } = cardInsights;
    const alternatives = topCards.filter(c => c.ID !== recommended.ID);

    return (
        <Link
            to="/alerts"
            className="block bg-indigo-600 rounded-2xl p-4 sm:p-5 text-white shadow-lg shadow-indigo-200 relative overflow-hidden hover:bg-indigo-700 transition-colors"
        >
            <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
            <div className="relative z-10 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="shrink-0 bg-white/20 p-2.5 rounded-xl">
                        <CreditCard size={22} />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-indigo-200 mb-0.5">
                            <Zap size={12} className="fill-current" /> Usá hoy
                        </div>
                        <p className="font-black text-lg truncate">{recommended.Nombre}</p>
                        {alternatives.length > 0 && (
                            <p className="text-[11px] text-indigo-200 truncate">
                                Alternativa: {alternatives.map(c => c.Nombre).join(', ')}
                            </p>
                        )}
                    </div>
                </div>
                <div className="shrink-0 text-right">
                    <p className="text-2xl font-black leading-none">{recommended.daysToCut}</p>
                    <p className="text-[10px] font-bold uppercase text-indigo-200">días de gracia</p>
                </div>
            </div>
        </Link>
    );
};

export default TodayCardSuggestion;
