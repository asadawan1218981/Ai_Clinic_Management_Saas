import { useState } from 'react';
import { toast } from 'sonner';
// Assuming we have an endpoint, but for now we mock the Stripe connect
export const SubscriptionModal = ({ isOpen, onClose, currentPlan }) => {
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleUpgrade = async (plan) => {
    setIsLoading(true);
    try {
      // In a real app, hit POST /api/v1/clinics/:id/subscribe
      // and redirect to Stripe URL
      toast.success(`Redirecting to Stripe for ${plan} plan...`);
      setTimeout(() => {
        onClose();
        setIsLoading(false);
      }, 1500);
    } catch (err) {
      toast.error('Failed to initiate upgrade');
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-background w-full max-w-lg rounded-lg shadow-xl p-6 relative">
        <button 
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
        >
          &times;
        </button>
        <h2 className="text-xl font-bold mb-4">Manage Subscription</h2>
        
        <div className="space-y-6">
          <div className="p-4 border rounded-lg bg-muted/50 flex justify-between items-center">
            <div>
              <p className="font-semibold text-lg">Current Plan: {currentPlan}</p>
              <p className="text-sm text-muted-foreground">Billed monthly</p>
            </div>
            <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
              Active
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className={`p-4 border rounded-lg ${currentPlan === 'Basic' ? 'border-primary shadow-sm' : ''}`}>
              <h3 className="font-bold mb-2">Basic</h3>
              <p className="text-sm text-muted-foreground mb-4">Up to 3 doctors, 1000 patients</p>
              <div className="text-2xl font-bold mb-4">$49<span className="text-sm text-muted-foreground font-normal">/mo</span></div>
              <button 
                onClick={() => handleUpgrade('Basic')}
                disabled={currentPlan === 'Basic' || isLoading}
                className="w-full py-2 border rounded-md disabled:opacity-50 hover:bg-muted"
              >
                {currentPlan === 'Basic' ? 'Current Plan' : 'Downgrade'}
              </button>
            </div>

            <div className={`p-4 border rounded-lg ${currentPlan === 'Premium' ? 'border-primary shadow-sm' : ''} relative overflow-hidden`}>
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-bl-lg">Recommended</div>
              <h3 className="font-bold mb-2">Premium</h3>
              <p className="text-sm text-muted-foreground mb-4">Unlimited doctors & patients</p>
              <div className="text-2xl font-bold mb-4">$149<span className="text-sm text-muted-foreground font-normal">/mo</span></div>
              <button 
                onClick={() => handleUpgrade('Premium')}
                disabled={currentPlan === 'Premium' || isLoading}
                className="w-full py-2 bg-primary text-primary-foreground rounded-md disabled:opacity-50"
              >
                {currentPlan === 'Premium' ? 'Current Plan' : 'Upgrade'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
