'use client';

interface ProgressBarProps {
  currentStep: 'cart' | 'shipping' | 'payment' | 'confirmation';
}

export default function ProgressBar({ currentStep }: ProgressBarProps) {
  const steps = [
    { key: 'cart', label: 'Panier', icon: 'fa-shopping-cart' },
    { key: 'shipping', label: 'Livraison', icon: 'fa-truck' },
    { key: 'payment', label: 'Paiement', icon: 'fa-credit-card' },
    { key: 'confirmation', label: 'Confirmation', icon: 'fa-check-circle' },
  ];

  const currentStepIndex = steps.findIndex(step => step.key === currentStep);

  return (
    <div className="bg-white py-6 px-4 md:px-8 rounded-2xl shadow-soft mb-8">
      <div className="max-w-4xl mx-auto">
        {/* Desktop Progress Bar */}
        <div className="hidden md:flex items-center justify-between">
          {steps.map((step, index) => {
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex;

            return (
              <div key={step.key} className="flex items-center flex-1">
                {/* Step Circle */}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg transition-all ${
                      isActive
                        ? 'bg-caramel text-white scale-110 shadow-medium'
                        : isCompleted
                        ? 'bg-success text-white'
                        : 'bg-border text-muted'
                    }`}
                  >
                    <i className={`fas ${isCompleted ? 'fa-check' : step.icon}`}></i>
                  </div>
                  <span
                    className={`mt-2 text-sm font-medium ${
                      isActive
                        ? 'text-caramel'
                        : isCompleted
                        ? 'text-success'
                        : 'text-muted'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>

                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="flex-1 h-1 mx-4 relative top-[-16px]">
                    <div
                      className={`h-full rounded-full transition-all ${
                        isCompleted ? 'bg-success' : 'bg-border'
                      }`}
                    ></div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Progress Bar */}
        <div className="md:hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-caramel text-white flex items-center justify-center font-bold">
                <i className={`fas ${steps[currentStepIndex].icon}`}></i>
              </div>
              <div>
                <p className="font-semibold text-espresso">{steps[currentStepIndex].label}</p>
                <p className="text-sm text-muted">
                  Étape {currentStepIndex + 1} sur {steps.length}
                </p>
              </div>
            </div>
          </div>
          <div className="w-full bg-border rounded-full h-2">
            <div
              className="bg-caramel h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
