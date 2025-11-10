import React from 'react';

interface OnboardingModalProps {
  isOpen: boolean;
  step: number;
  setStep: (step: number) => void;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    title: 'Welcome to AI Workflow!',
    content: "Let's take a quick tour to see how you can automate your processes in just a few clicks.",
    targetId: null,
  },
  {
    title: '1. Describe Your Workflow',
    content: 'Start by describing the process you want to automate in plain English. The more detail you provide, the better the AI can assist you.',
    targetId: 'workflow-description',
  },
  {
    title: '2. Generate with AI',
    content: 'Click the "Generate Workflow" button. Our AI will analyze your description and create a step-by-step plan for you.',
    targetId: 'generate-workflow-btn',
  },
  {
    title: '3. Customize Your Workflow',
    content: "Your workflow is fully editable! Click the edit icon on any task to change its details, or use the handles to drag and drop tasks to reorder them.",
    targetId: 'task-list',
  },
  {
    title: '4. Run & Save',
    content: 'Use the controls to simulate your workflow and see it in action. When you\'re happy with it, give it a name and click "Save".',
    targetId: 'run-workflow-btn',
  },
  {
    title: "You're All Set!",
    content: 'You now know the basics of creating powerful, AI-driven workflows. Start automating!',
    targetId: null,
  },
];

const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, step, setStep, onClose }) => {
  if (!isOpen) return null;

  const currentStep = TOUR_STEPS[step];

  const handleNext = () => {
    if (step < TOUR_STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4">
      <div className="bg-surface rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full relative transform transition-all" role="dialog" aria-modal="true">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Close tour"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
        </button>

        <div className="text-center">
            <h3 className="text-2xl font-bold text-on-surface mb-2">{currentStep.title}</h3>
            <p className="text-on-surface-secondary mb-6">{currentStep.content}</p>
        </div>

        <div className="flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-on-surface-secondary hover:text-on-surface transition-colors"
          >
            Skip
          </button>
          
          <div className="flex items-center space-x-2">
            {step > 0 && (
              <button
                onClick={handlePrev}
                className="px-4 py-2 rounded-lg text-sm font-medium text-on-surface-secondary bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Previous
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-6 py-2 rounded-lg text-sm font-bold text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              {step === TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}
            </button>
          </div>
        </div>

        <div className="flex justify-center mt-6 space-x-2">
            {TOUR_STEPS.map((_, index) => (
                <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-colors ${step === index ? 'bg-primary' : 'bg-gray-300'}`}
                />
            ))}
        </div>
      </div>
    </div>
  );
};

export default OnboardingModal;