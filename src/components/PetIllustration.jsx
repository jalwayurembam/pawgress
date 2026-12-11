import { PETS } from '../utils/pet';

// Uses the same local illustration asset everywhere so each buddy stays recognisable.
export default function PetIllustration({ type, className = '', alt, decorative = false }) {
  const pet = PETS[type] || PETS.cat;
  return (
    <img
      className={`pet-illustration ${className}`.trim()}
      src={`${import.meta.env.BASE_URL}${pet.image.replace(/^\//, '')}`}
      alt={decorative ? '' : (alt || pet.label)}
      aria-hidden={decorative ? 'true' : undefined}
      draggable="false"
    />
  );
}
