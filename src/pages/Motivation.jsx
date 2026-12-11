import { Link } from 'react-router-dom';
import { CalendarHeart, CheckCircle2, Clock, Coins, Flame, Hourglass, ListChecks, Lock, Medal, Moon, Mountain, PawPrint, Sprout, Sunrise, Swords, Target, Zap } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import QuoteCard from '../components/QuoteCard';
import ProgressBar from '../components/ProgressBar';
import { useApp } from '../context/AppContext';
import { dayKey, formatMinutes } from '../utils/date';
import { minutesOn, percent, studyStreak } from '../utils/statistics';
import { dailyChallenges } from '../utils/challenges';
import { evaluateAchievements } from '../utils/achievements';
import { ENCOURAGEMENTS, pick } from '../utils/quotes';

const Icons = { CalendarHeart, CheckCircle2, Clock, Flame, Hourglass, ListChecks, Moon, Mountain, PawPrint, Sprout, Sunrise, Target, Zap };

function Encouragement({ minutes, goal, streak }) {
  const pct = percent(minutes, goal);
  const seed = new Date().getDate();
  let tone = 'lavender';
  let emoji = '🌱';
  let text = pick(ENCOURAGEMENTS.notStarted, seed);
  if (pct >= 100) { tone = 'mint'; emoji = '🎉'; text = pick(ENCOURAGEMENTS.goalReached, seed); }
  else if (pct >= 50) { tone = 'blue'; emoji = '💪'; text = pick(ENCOURAGEMENTS.halfway, seed); }
  else if (minutes > 0) { tone = 'peach'; emoji = '✨'; text = pick(ENCOURAGEMENTS.started, seed); }

  return (
    <div className={`card encouragement tone-${tone}`}>
      <span className="encouragement__emoji" aria-hidden>{emoji}</span>
      <div className="encouragement__body">
        <p className="encouragement__text">{text}</p>
        <p className="muted small">
          {formatMinutes(minutes)} of {formatMinutes(goal)} today{streak > 1 ? ` · ${streak}-day streak 🔥` : ''}
        </p>
        <ProgressBar value={pct} tone={tone} label="Daily goal progress" />
      </div>
      {pct < 100 && <Link to="/timer" className="btn btn--primary btn--sm">Focus now</Link>}
    </div>
  );
}

export default function Motivation() {
  const { sessions, tasks, habits, pet, settings, claimed, claimChallenge } = useApp();
  const challenges = dailyChallenges({ sessions, tasks, habits });
  const achievements = evaluateAchievements({ sessions, tasks, habits, pet, goal: settings.dailyGoal });
  const unlocked = achievements.filter((a) => a.unlocked).length;
  const todayMinutes = minutesOn(sessions, dayKey());

  return (
    <>
      <PageHeader title="Motivation Corner" subtitle="A little encouragement, a few challenges and badges to collect." />
      <Encouragement minutes={todayMinutes} goal={settings.dailyGoal} streak={studyStreak(sessions)} />

      <div className="grid-2 motivation-grid">
        <QuoteCard title="Need a boost?" shuffle className="quote-card--large" />
        <div className="card">
          <div className="card__header">
            <h3 className="card__title"><Swords size={18} aria-hidden /> Today’s challenges</h3>
            <span className="muted small">New ones tomorrow</span>
          </div>
          <ul className="challenge-list">
            {challenges.map((c) => {
              const isClaimed = claimed.includes(c.key);
              return (
                <li key={c.key} className={`challenge ${c.done ? 'is-done' : ''}`}>
                  <div className="challenge__body">
                    <p>{c.text}</p>
                    <ProgressBar value={(c.value / c.target) * 100} tone={c.done ? 'mint' : 'lavender'} label={c.text} />
                    <span className="small muted">{c.value}/{c.target}</span>
                  </div>
                  {isClaimed ? (
                    <span className="claimed">Claimed ✓</span>
                  ) : (
                    <button className="btn btn--sm btn--coin" disabled={!c.done} onClick={() => claimChallenge(c)} title={c.done ? 'Claim reward' : 'Complete the challenge to claim'}>
                      <Coins size={14} /> {c.reward}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <section>
        <div className="section-head">
          <h3 className="section-title"><Medal size={18} aria-hidden /> Achievement badges</h3>
          <span className="muted small">{unlocked} of {achievements.length} unlocked</span>
        </div>
        <div className="badge-grid">
          {achievements.map((a) => {
            const Icon = Icons[a.icon] || Medal;
            return (
              <div key={a.id} className={`badge ${a.unlocked ? 'is-unlocked' : ''}`}>
                <span className="badge__icon">{a.unlocked ? <Icon size={24} aria-hidden /> : <Lock size={20} aria-hidden />}</span>
                <strong>{a.title}</strong>
                <span className="small muted">{a.description}</span>
                {!a.unlocked && (
                  <>
                    <ProgressBar value={a.progress} label={`${a.title} progress`} />
                    <span className="small muted">
                      {a.unit === 'min' ? `${formatMinutes(a.value)} / ${formatMinutes(a.target)}` : `${a.value} / ${a.target}`}
                    </span>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
