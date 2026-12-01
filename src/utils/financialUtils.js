import { startOfMonth, endOfMonth, isWithinInterval, parseISO } from 'date-fns';

// Cuentas de ahorro/emergencia: se muestran aparte, no suman a totales
// y alimentan la meta "Fondo de Emergencia".
// Criterio: tipo Inversión/Ahorro o nombre con palabra clave.
export const isEmergencyAccount = (acc) =>
    acc.Tipo === 'Inversión' || acc.Tipo === 'Ahorro' || /ahorro|emergencia|reserva/i.test(acc.Nombre || '');

// Saldo real total de las cuentas de emergencia/ahorro
export const getEmergencyBalance = (accounts) =>
    (accounts || [])
        .filter(a => a.Tipo !== 'Tarjeta de Crédito' && isEmergencyAccount(a))
        .reduce((sum, a) => sum + (parseFloat(a.SaldoActual) || 0), 0);

export const calculateMonthlyTotals = (transactions) => {
    const now = new Date();
    const start = startOfMonth(now);
    const end = endOfMonth(now);

    const monthlyTransactions = transactions.filter(tx =>
        tx.Categoria !== 'Traspaso de saldo' && isWithinInterval(parseISO(tx.FechaCreacion || tx.Fecha), { start, end })
    );

    const income = monthlyTransactions
        .filter(tx => tx.Tipo === 'Ingreso')
        .reduce((acc, curr) => acc + (parseFloat(curr.Monto) || 0), 0);

    const expense = monthlyTransactions
        .filter(tx => tx.Tipo === 'Gasto')
        .reduce((acc, curr) => acc + (parseFloat(curr.Monto) || 0), 0);

    return { income, expense, balance: income - expense };
};

export const calculateCategoryTotals = (transactions) => {
    const totals = {};

    transactions
        .filter(tx => tx.Tipo === 'Gasto' && tx.Categoria !== 'Traspaso de saldo')
        .forEach(tx => {
            const amount = parseFloat(tx.Monto) || 0;
            if (totals[tx.Categoria]) {
                totals[tx.Categoria] += amount;
            } else {
                totals[tx.Categoria] = amount;
            }
        });

    return Object.keys(totals).map(cat => ({
        name: cat,
        value: totals[cat]
    })).sort((a, b) => b.value - a.value);
};

export const formatCurrency = (value) => {
    const num = parseFloat(value);
    const safeValue = isNaN(num) ? 0 : num;
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(safeValue);
};

export const getCategoryAlerts = (transactions) => {
    const categoryTotals = calculateCategoryTotals(transactions);
    const totalExpense = categoryTotals.reduce((acc, curr) => acc + curr.value, 0);

    if (totalExpense === 0) return [];

    return categoryTotals
        .map(cat => ({
            ...cat,
            percentage: (cat.value / totalExpense) * 100
        }))
        .filter(cat => cat.percentage > 25) // Alerta si una categoría supera el 25%
        .sort((a, b) => b.percentage - a.percentage);
};

export const calculateFinancialScore = (income, expense, totalDebt, totalSavings) => {
    let score = 0;

    // 1. Salud del Flujo de Caja (Max 40 pts)
    if (income > 0) {
        const savingsRate = ((income - expense) / income) * 100;
        if (savingsRate >= 20) score += 40;
        else if (savingsRate >= 10) score += 30;
        else if (savingsRate > 0) score += 20;
        else score += 0; // Déficit
    }

    // 2. Nivel de Endeudamiento (Max 30 pts)
    // Sano: Deuda < 30% de Ingreso Mensual (Simulado)
    const debtRatio = income > 0 ? (totalDebt / income) * 100 : 100;
    if (debtRatio === 0) score += 30;
    else if (debtRatio < 30) score += 25;
    else if (debtRatio < 50) score += 15;
    else score += 5;

    // 3. Liquidez / Ahorro Acumulado (Max 30 pts)
    // Sano: Tener al menos 1 mes de gastos cubierto
    if (expense > 0 && totalSavings > expense) score += 30;
    else if (expense > 0 && totalSavings > (expense * 0.5)) score += 15;
    else if (totalSavings > 0) score += 5;

    return Math.min(100, Math.max(0, score));
};

export const getFinancialKPIs = (transactions, accounts) => {
    const monthlyStats = calculateMonthlyTotals(transactions);

    // Total Ahorros (Cuentas que NO son TC y NO son Efectivo si se quiere, pero asumamos todo lo liquido positivo)
    const totalSavings = accounts
        .filter(a => a.Tipo !== 'Tarjeta de Crédito')
        .reduce((sum, a) => sum + (parseFloat(a.SaldoActual) || 0), 0);

    const totalDebt = accounts
        .filter(a => a.Tipo === 'Tarjeta de Crédito')
        .reduce((sum, a) => sum + Math.abs(parseFloat(a.SaldoActual) || 0), 0);

    // Días de Supervivencia: Cuánto duro si dejo de ganar dinero hoy
    // Gasto diario promedio
    const now = new Date();
    const dayOfMonth = now.getDate();
    const dailyExpense = dayOfMonth > 0 ? monthlyStats.expense / dayOfMonth : 0;
    const survivalDays = dailyExpense > 0 ? Math.floor(totalSavings / dailyExpense) : (totalSavings > 0 ? 999 : 0);

    return {
        score: calculateFinancialScore(monthlyStats.income, monthlyStats.expense, totalDebt, totalSavings),
        savingsRate: monthlyStats.income > 0 ? ((monthlyStats.income - monthlyStats.expense) / monthlyStats.income) * 100 : 0,
        survivalDays,
        totalSavings,
        totalDebt,
        monthlyIncome: monthlyStats.income,
        monthlyExpense: monthlyStats.expense
    };
};

// ------------------------------------------------------------------
// MES DE TRABAJO Y TRASPASOS ENTRE MESES
// El mes "activo" no lo decide el calendario: lo decide Santi al cerrar
// cada mes. Los cierres se guardan en la hoja Configuracion como
// { Tipo: 'MesCerrado', Valor: 'MES-YYYY-MM' }. Se guarda con prefijo para que
// Google Sheets no lo convierta en fecha.
// ------------------------------------------------------------------
export const CARRYOVER_CATEGORY = 'Traspaso de saldo';
export const CLOSED_MONTH_TYPE = 'MesCerrado';

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MONTHS_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** Traspaso de saldo entre meses: no es un gasto ni un ingreso real. */
export const isCarryover = (tx) => tx && tx.Categoria === CARRYOVER_CATEGORY;

export const addMonthsYM = (ym, n) => {
    const [y, m] = ym.split('-').map(Number);
    const d = new Date(y, m - 1 + n, 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const monthShortLabel = (ym) => {
    const [y, m] = ym.split('-');
    return `${MONTHS_SHORT[parseInt(m, 10) - 1]}-${y.slice(2)}`;
};

export const monthLongLabel = (ym) => {
    const [y, m] = ym.split('-');
    return `${MONTHS_LONG[parseInt(m, 10) - 1]} ${y}`;
};

export const lastDayOfMonth = (ym) => {
    const [y, m] = ym.split('-').map(Number);
    return `${ym}-${String(new Date(y, m, 0).getDate()).padStart(2, '0')}`;
};

/** Meses cerrados (YYYY-MM) leídos de la hoja Configuracion. */
export const getClosedMonths = (settings = []) =>
    settings
        .filter(s => s && s.Tipo === CLOSED_MONTH_TYPE)
        .map(s => String(s.Valor || '').match(/(\d{4})-(\d{2})/))
        .filter(Boolean)
        .map(m => `${m[1]}-${m[2]}`)
        .sort();

/**
 * Mes de trabajo: el mes siguiente al último cierre.
 * Si nunca se cerró un mes, el mes anterior al del calendario, para que
 * el mes recién terminado no se dé por cerrado solo.
 */
export const getActiveMonth = (settings = []) => {
    const closed = getClosedMonths(settings);
    const calendarMonth = new Date().toISOString().slice(0, 7);
    if (closed.length) return addMonthsYM(closed[closed.length - 1], 1);
    return addMonthsYM(calendarMonth, -1);
};
