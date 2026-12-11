import { useCallback, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

export default function ExamPanicCalculatorPage() {
  const { pet } = useApp();
  const frameRef = useRef(null);

  const syncPet = useCallback(() => {
    frameRef.current?.contentWindow?.postMessage(
      { type: 'PAWGress_PET_CHANGED', petType: pet.type || 'cat' },
      window.location.origin,
    );
  }, [pet.type]);

  useEffect(() => {
    syncPet();
  }, [syncPet]);

  return (
    <div className="calculator-frame">
      <iframe
        ref={frameRef}
        src={`${import.meta.env.BASE_URL}exam_panic_to_plan_calculator.html`}
        title="Exam Panic to Plan Calculator"
        onLoad={syncPet}
      />
    </div>
  );
}
