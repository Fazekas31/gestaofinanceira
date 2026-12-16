import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ONBOARDING_STEPS } from '../data/onboardingSteps';

export const ONBOARDING_STORAGE_KEY = 'gestao_financeira_tour_seen';

export interface TargetRect {
  top: number;
  left: number;
  width: number;
  height: number;
  bottom: number;
}

export function useOnboardingTour() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(
    () => !localStorage.getItem(ONBOARDING_STORAGE_KEY),
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);

  const currentStep = ONBOARDING_STEPS[stepIndex] ?? ONBOARDING_STEPS[0];

  const measureTarget = useCallback(() => {
    if (!isOpen) {
      setTargetRect(null);
      return;
    }
    const element = document.querySelector(
      `[data-tour="${currentStep.target}"]`,
    );
    if (!element) {
      setTargetRect(null);
      return;
    }
    const rect = element.getBoundingClientRect();
    setTargetRect({
      top: rect.top,
      left: rect.left,
      width: rect.width,
      height: rect.height,
      bottom: rect.bottom,
    });
  }, [isOpen, currentStep.target]);

  useEffect(() => {
    if (isOpen && location.pathname !== '/dashboard') {
      navigate('/dashboard', { replace: true });
    }
  }, [isOpen, location.pathname, navigate]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const frameId = window.requestAnimationFrame(measureTarget);
    window.addEventListener('resize', measureTarget);
    window.addEventListener('scroll', measureTarget, true);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', measureTarget);
      window.removeEventListener('scroll', measureTarget, true);
    };
  }, [isOpen, measureTarget, location.pathname]);

  const closeTour = useCallback(() => {
    localStorage.setItem(ONBOARDING_STORAGE_KEY, '1');
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeTour();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeTour]);

  const startTour = useCallback(() => {
    setStepIndex(0);
    setIsOpen(true);
    if (location.pathname !== '/dashboard') {
      navigate('/dashboard');
    }
  }, [location.pathname, navigate]);

  const nextStep = useCallback(() => {
    if (stepIndex >= ONBOARDING_STEPS.length - 1) {
      closeTour();
      return;
    }
    setStepIndex((prev) => prev + 1);
  }, [stepIndex, closeTour]);

  const prevStep = useCallback(() => {
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  return {
    isOpen,
    stepIndex,
    totalSteps: ONBOARDING_STEPS.length,
    currentStep,
    targetRect,
    startTour,
    nextStep,
    prevStep,
    closeTour,
  };
}
