import { useState } from 'react';
import { Quote, RefreshCw } from 'lucide-react';
import { quoteOfTheDay, randomQuote } from '../utils/quotes';

export default function QuoteCard({ title = 'Quote of the day', shuffle = false, className = '' }) {
  const [quote, setQuote] = useState(() => quoteOfTheDay());
  const [spin, setSpin] = useState(false);

  const next = () => {
    setQuote((q) => randomQuote(q));
    setSpin(true);
    setTimeout(() => setSpin(false), 500);
  };

  return (
    <div className={`card quote-card ${className}`}>
      <div className="card__header">
        <h3 className="card__title">
          <Quote size={18} aria-hidden /> {title}
        </h3>
        {shuffle && (
          <button className={`icon-btn ${spin ? 'is-spinning' : ''}`} onClick={next} aria-label="Show another quote">
            <RefreshCw size={18} />
          </button>
        )}
      </div>
      <blockquote key={quote.text} className="quote-card__text fade-in">
        “{quote.text}”
      </blockquote>
      <cite className="quote-card__author">— {quote.author}</cite>
    </div>
  );
}
