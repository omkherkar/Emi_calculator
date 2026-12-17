import { useMemo, useState, useEffect } from 'react';
import { ArrowDownRight, Check, ChevronDown, CircleHelp, Command, RotateCcw, ShieldCheck } from 'lucide-react';


const initial = { amount: '2500000', rate: '8.5', years: '20'  };

function money(value, currency = 'INR', compact = false) {
  if (!Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency, 
    maximumFractionDigits: 0,
    notation: compact && value >= 100000 ? 'compact' : 'standard',
    compactDisplay: 'short',
  }).format(value);
}

function NumberField({ id, label, value, onChange, suffix, prefix, min, max, step = 1, error, help }) {
  return <div className="field-wrap">
    <label className="field-label" htmlFor={id}>{label}</label>
    <div className={`number-field ${error ? 'invalid' : ''}`}>
      {prefix && <span className="affix prefix">{prefix}</span>}
      <input id={id} type="number" inputMode="decimal" value={value} min={min} max={max} step={step}
        aria-invalid={Boolean(error)} aria-describedby={`${id}-help ${id}-error`}
        onChange={event => onChange(event.target.value)} />
      {suffix && <span className="affix suffix">{suffix}</span>}
    </div>
    <div className="field-foot"><span id={`${id}-help`}>{help}</span>{error && <span className="error" id={`${id}-error`}>{error}</span>}</div>
  </div>;
}

export default function App() {
  const [values, setValues] = useState(initial)
  const [currency, setCurrency] = useState('INR');

  const errors = useMemo(() => {
    const amount = Number(values.amount), rate = Number(values.rate), years = Number(values.years);
    return {
      amount: !values.amount || !Number.isFinite(amount) || amount <= 0 ? 'Enter an amount above 0' : amount > 10000000000 ? 'Maximum amount is 10 billion' : '',
      rate: values.rate === '' || !Number.isFinite(rate) || rate < 0 ? 'Rate must be 0% or more' : rate > 100 ? 'Maximum rate is 100%' : '',
      years: !values.years || !Number.isFinite(years) || years < 1 ? 'Tenure must be above 1' : years > 50 ? 'Maximum tenure is 50 years' : '',
    };
  }, [values]);

  const valid = Object.values(errors).every(error => !error);

  const result = useMemo(() => {
    if (!valid) return null;
    const principal = Number(values.amount), months = Number(values.years) * 12;
    const monthlyRate = Number(values.rate) / 1200;
    const emi = monthlyRate === 0 ? principal / months : principal * monthlyRate * (1 + monthlyRate) ** months / ((1 + monthlyRate) ** months - 1);
    return { emi, interest: emi * months - principal, total: emi * months };
  }, [values, valid]);

  const set = (key, value) => setValues(current => ({ ...current, [key]: value }));

  const reset = () => setValues(initial);

  const currencySymbol = currency === 'INR' ? '₹' : currency === 'USD' ? '$' : '€';

  const principalShare = result ? Number(values.amount) / result.total : 0.68;

  const fmt = (value, compact = false) => money(value, currency, compact);

  return <main className="page-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="Credit-samadhan">
        <span className="brand-icon">
          <Command size={18} strokeWidth={2.5}/>
        </span>
        <span>Credit Samadhan
          <span className="brand-dot">.</span>
        </span>
      </a>
      <nav className="top-nav">
        <a className="active" href="#calculator">Calculator</a>
        <a href="#how-it-works">How it works</a>
        <a href="#about">About</a>
      </nav>
      <button className="currency-select" onClick={() => setCurrency(current => current === 'INR' ? 'USD' : current === 'USD' ? 'EUR' : 'INR')} aria-label={`Currency ${currency}; click to change`}>
        <span className="currency-globe">◎</span>{currency}
        <ChevronDown size={14}/>
      </button>
    </header>

    
    <section className="calculator-card" id="calculator" aria-label="Loan EMI calculator">
      <div className="inputs-panel">
        <div className="panel-heading">
          <div>
            <div className="section-kicker">
              THE DETAILS
            </div>
            <h2>Let’s run the numbers.</h2>
          </div>
          <button className="reset-button" onClick={reset}><RotateCcw size={14}/> Reset</button>
        </div>

        <div className="fields">
          <NumberField id="amount" label="Loan amount" value={values.amount} onChange={v => set('amount', v)} prefix={currencySymbol} min="1" max="10000000000" step="10000" help={`Between ${currencySymbol} 1 and ${currencySymbol} 10,000,000,000`} error={errors.amount}/>
          <NumberField id="rate" label="Interest rate" value={values.rate} onChange={v => set('rate', v)} suffix="% p.a." min="0" max="100" step="0.1" help="Annual interest rate" error={errors.rate}/>
          <NumberField id="tenure" label="Loan tenure" value={values.years} onChange={v => set('years', v)} suffix="years" min="1" max="50" step="1" help="From 1 year up to 50 years" error={errors.years}/>
        </div>
        <div className="secure-note">
          <span><ShieldCheck size={16}/></span>
          <div>
            <strong>Your numbers stay yours.</strong>
            <small>Everything is calculated right here, on your device.</small>
          </div>
        </div>
      </div>

      <div className="results-panel">
        <div className="results-top">
          <span className="result-label">YOUR MONTHLY EMI</span>
          <span className="live-dot" title="Updates as you type"/>
        </div>
        <div className="emi-value" aria-live="polite">
          {result ? fmt(result.emi) : '—'}
        </div>
        <div className="result-caption">
          A steady step toward what’s next.
        </div>
        <div className="chart-area" aria-hidden="true">
          <div className="chart-legend">
            <span><i className="legend-principal"/> Principal</span>
            <span><i className="legend-interest"/> Interest</span>
          </div>
          <div className="donut-wrap">
            <div className="donut" style={{ background: `conic-gradient(#789777 0deg ${principalShare * 360}deg, #dce6dc ${principalShare * 360}deg 360deg)` }}>
              <div className="donut-hole">
                <span>LOAN</span>
                <strong>{result ? fmt(Number(values.amount), true) : '—'}</strong>
              </div>
            </div>
          </div>
        </div>

        <div className="breakdown">
          <div className="breakdown-row">
            <span><i className="dot principal-dot"/>Principal amount</span>
            <strong>{result ? fmt(Number(values.amount)) : '—'}</strong>
          </div>
          <div className="breakdown-row">
            <span><i className="dot interest-dot"/>Total interest</span>
            <strong>{result ? fmt(result.interest) : '—'}</strong>
          </div>
          <div className="breakdown-row total-row">
            <span>Total amount payable</span>
            <strong>{result ? fmt(result.total) : '—'}</strong>
          </div>
        </div>


        <div className="result-foot">
          <span><Check size={14}/> Calculation updated</span>
          <span><CircleHelp size={14}/> <a href="#how-it-works">How we calculate</a></span>
        </div>
      </div>
    </section>

    
    <footer id="how-it-works">
      <span>Credit Samadhan</span>
      <span className="footer-note">
        <ArrowDownRight size={13}/> EMI = principal × monthly rate × (1 + rate)<sup>n</sup> ÷ ((1 + rate)<sup>n</sup> − 1)
      </span>
      <a id="about" href="#home">Made for clarity ↗</a>
    </footer>
  </main>;
}
