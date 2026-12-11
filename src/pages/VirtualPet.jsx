import { useState } from 'react';
import { Coins, Heart, Pencil, RefreshCw, ShoppingBag, Sparkles, Utensils } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import ProgressBar from '../components/ProgressBar';
import Modal from '../components/Modal';
import Field from '../components/Field';
import { useApp } from '../context/AppContext';
import useNow from '../hooks/useNow';
import { FOODS, PETS, REWARDS, TOYS, TOY_COOLDOWN_MS, petMood } from '../utils/pet';
import PetIllustration from '../components/PetIllustration';

function validatePetName(name) {
  const clean = name.trim();
  if (!clean) return 'Your buddy needs a name.';
  if (clean.length > 20) return 'Keep it under 20 characters.';
  return '';
}

function PetPicker({ initialType, initialName = '', onConfirm, onCancel }) {
  const [type, setType] = useState(initialType || 'cat');
  const [name, setName] = useState(initialName || PETS[initialType || 'cat'].defaultName);
  const [touched, setTouched] = useState(Boolean(initialName));
  const [error, setError] = useState('');

  const choose = (key) => {
    setType(key);
    if (!touched) setName(PETS[key].defaultName);
  };

  const submit = (e) => {
    e.preventDefault();
    const err = validatePetName(name);
    setError(err);
    if (!err) onConfirm(type, name.trim());
  };

  return (
    <form onSubmit={submit} className="form-stack" noValidate>
      <div className="pet-picker" role="radiogroup" aria-label="Choose a pet">
        {Object.entries(PETS).map(([key, p]) => (
          <button type="button" key={key} role="radio" aria-checked={type === key} className={`pet-option ${type === key ? 'is-active' : ''}`} onClick={() => choose(key)}>
            <PetIllustration type={key} className="pet-option__image" decorative />
            <strong>{p.label}</strong>
            <small>{p.blurb}</small>
          </button>
        ))}
      </div>
      <Field label="Name" htmlFor="pet-name" error={error}>
        <input id="pet-name" value={name} onChange={(e) => { setName(e.target.value); setTouched(true); }} maxLength={30} />
      </Field>
      <div className="row gap-sm">
        <button className="btn btn--primary" type="submit"><Heart size={18} /> {initialType ? 'Save changes' : 'Adopt'}</button>
        {onCancel && <button className="btn btn--ghost" type="button" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}

export default function VirtualPet() {
  const { pet, adoptPet, renamePet, buyItem, feedPet, playWithToy } = useApp();
  const now = useNow(30000);
  const [changing, setChanging] = useState(false);

  if (!pet.type) {
    return (
      <>
        <PageHeader title="Study Buddy" subtitle="Adopt a pet that grows happier as you study, finish tasks and keep habits." />
        <div className="card adopt-card">
          <h3 className="card__title"><Sparkles size={18} aria-hidden /> Choose your study buddy</h3>
          <p className="muted">You already have <strong>{pet.coins} coins</strong> to spend on treats and toys.</p>
          <PetPicker onConfirm={adoptPet} />
        </div>
      </>
    );
  }

  const info = PETS[pet.type];
  const mood = petMood(pet, now);
  const ownedFood = FOODS.filter((f) => pet.inventory[f.id]);
  const ownedToys = TOYS.filter((t) => pet.toys.includes(t.id));

  return (
    <>
      <PageHeader
        title="Study Buddy"
        subtitle="Your pet gets happier with every focus session, finished task and habit."
        actions={<span className="coin-pill coin-pill--lg"><Coins size={18} aria-hidden /> {pet.coins} coins</span>}
      />

      <div className="pet-layout">
        <section className={`card pet-stage mood-${mood.key}`}>
          <div className="pet-stage__scene">
            <span className="pet-stage__mood" title={mood.label}>{mood.emoji}</span>
            <PetIllustration type={pet.type} className="pet-stage__pet" alt={`${info.label}, feeling ${mood.label}`} />
            <span className="pet-stage__shadow" aria-hidden />
          </div>
          <div className="pet-stage__name">
            <h2>{pet.name}</h2>
            <button className="icon-btn icon-btn--sm" onClick={() => setChanging(true)} aria-label="Rename or change pet"><Pencil size={15} /></button>
          </div>
          <p className="speech">“{mood.message}”</p>
          <div className="pet-stats">
            <div>
              <span className="pet-stats__label"><Heart size={14} aria-hidden /> Happiness <b>{Math.round(pet.happiness)}%</b></span>
              <ProgressBar value={pet.happiness} tone="pink" label="Happiness" />
            </div>
            <div>
              <span className="pet-stats__label"><Utensils size={14} aria-hidden /> Fullness <b>{Math.round(pet.fullness)}%</b></span>
              <ProgressBar value={pet.fullness} tone="peach" label="Fullness" />
            </div>
          </div>
          <div className="earn-box">
            <strong>How to earn coins</strong>
            <ul>
              <li>⏱️ Focus session: <b>+{Math.round(25 * REWARDS.sessionCoinsPerMinute)}</b> per 25 min</li>
              <li>✅ Complete a task: <b>+{REWARDS.taskCoins}</b></li>
              <li>🌿 Check off a habit: <b>+{REWARDS.habitCoins}</b></li>
              <li>🏅 Daily challenges: <b>+8 to +18</b></li>
            </ul>
          </div>
        </section>

        <div className="stack">
          <section className="card">
            <div className="card__header"><h3 className="card__title"><Heart size={18} aria-hidden /> Care for {pet.name}</h3></div>
            {ownedFood.length || ownedToys.length ? (
              <div className="inventory">
                {ownedFood.map((f) => (
                  <button key={f.id} className="inventory-item" onClick={() => feedPet(f.id)}>
                    <span aria-hidden>{f.emoji}</span>
                    <strong>Feed {f.name}</strong>
                    <small>×{pet.inventory[f.id]} · +{f.fullness} fullness</small>
                  </button>
                ))}
                {ownedToys.map((t) => {
                  const wait = TOY_COOLDOWN_MS - (now.getTime() - (pet.toyCooldowns?.[t.id] || 0));
                  const ready = wait <= 0;
                  return (
                    <button key={t.id} className="inventory-item" onClick={() => playWithToy(t.id)} disabled={!ready}>
                      <span aria-hidden>{t.emoji}</span>
                      <strong>Play: {t.name}</strong>
                      <small>{ready ? `+${t.happiness} happiness` : `Ready in ${Math.ceil(wait / 60000)} min`}</small>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="muted">Your basket is empty. Buy a treat or toy from the shop below!</p>
            )}
          </section>

          <section className="card">
            <div className="card__header"><h3 className="card__title"><ShoppingBag size={18} aria-hidden /> Shop</h3></div>
            <h4 className="shop-heading">Treats</h4>
            <div className="shop-grid">
              {FOODS.map((f) => (
                <div key={f.id} className="shop-item">
                  <span className="shop-item__emoji" aria-hidden>{f.emoji}</span>
                  <strong>{f.name}</strong>
                  <small className="muted">+{f.fullness} fullness · +{f.happiness} joy</small>
                  <button className="btn btn--sm btn--coin" onClick={() => buyItem('food', f.id)} disabled={pet.coins < f.price}>
                    <Coins size={14} /> {f.price}
                  </button>
                </div>
              ))}
            </div>
            <h4 className="shop-heading">Toys <small className="muted">(reusable every 2 hours)</small></h4>
            <div className="shop-grid">
              {TOYS.map((t) => {
                const owned = pet.toys.includes(t.id);
                return (
                  <div key={t.id} className="shop-item">
                    <span className="shop-item__emoji" aria-hidden>{t.emoji}</span>
                    <strong>{t.name}</strong>
                    <small className="muted">+{t.happiness} happiness</small>
                    {owned ? (
                      <span className="claimed">Owned ✓</span>
                    ) : (
                      <button className="btn btn--sm btn--coin" onClick={() => buyItem('toy', t.id)} disabled={pet.coins < t.price}>
                        <Coins size={14} /> {t.price}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {changing && (
        <Modal title="Your study buddy" onClose={() => setChanging(false)} size="lg">
          <p className="muted"><RefreshCw size={14} aria-hidden /> Switching pets keeps your coins, food and toys.</p>
          <PetPicker
            initialType={pet.type}
            initialName={pet.name}
            onConfirm={(type, name) => {
              if (type !== pet.type) adoptPet(type, name);
              else renamePet(name);
              setChanging(false);
            }}
            onCancel={() => setChanging(false)}
          />
        </Modal>
      )}
    </>
  );
}
