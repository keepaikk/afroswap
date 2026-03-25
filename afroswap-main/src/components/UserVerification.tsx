import React, { useState } from 'react';
import { Shield, Upload, CheckCircle, AlertTriangle, Camera, FileText, CreditCard, User } from 'lucide-react';

export type VerificationType = 'identity' | 'address' | 'phone' | 'bank' | 'business';

export interface VerificationStep {
  id: VerificationType;
  title: string;
  description: string;
  required: boolean;
  status: 'pending' | 'in_review' | 'approved' | 'rejected';
  icon: React.ReactNode;
}

interface UserVerificationProps {
  currentStep?: VerificationType;
  onStepComplete: (step: VerificationType, data: any) => void;
  userLevel: 'basic' | 'verified' | 'premium';
}

const UserVerification: React.FC<UserVerificationProps> = ({
  currentStep = 'identity',
  onStepComplete,
  userLevel,
}) => {
  const [activeStep, setActiveStep] = useState<VerificationType>(currentStep);
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File[]}>({});
  const [formData, setFormData] = useState<{[key: string]: any}>({});

  const verificationSteps: VerificationStep[] = [
    {
      id: 'identity',
      title: 'Identity Verification',
      description: 'Upload government-issued ID for identity verification',
      required: true,
      status: userLevel === 'basic' ? 'pending' : 'approved',
      icon: <User size={24} className="text-blue-400" />,
    },
    {
      id: 'address',
      title: 'Address Verification',
      description: 'Verify your residential address with utility bill or bank statement',
      required: true,
      status: 'pending',
      icon: <FileText size={24} className="text-green-400" />,
    },
    {
      id: 'phone',
      title: 'Phone Verification',
      description: 'Verify your phone number with SMS code',
      required: true,
      status: 'pending',
      icon: <Shield size={24} className="text-purple-400" />,
    },
    {
      id: 'bank',
      title: 'Financial Verification',
      description: 'Link bank account or payment method for higher limits',
      required: false,
      status: 'pending',
      icon: <CreditCard size={24} className="text-amber-400" />,
    },
    {
      id: 'business',
      title: 'Business Verification',
      description: 'Verify business registration for merchant account',
      required: false,
      status: 'pending',
      icon: <CheckCircle size={24} className="text-emerald-400" />,
    },
  ];

  const handleFileUpload = (stepId: string, files: FileList | null) => {
    if (!files) return;
    
    const fileArray = Array.from(files);
    setUploadedFiles(prev => ({
      ...prev,
      [stepId]: [...(prev[stepId] || []), ...fileArray]
    }));
  };

  const removeFile = (stepId: string, index: number) => {
    setUploadedFiles(prev => ({
      ...prev,
      [stepId]: prev[stepId]?.filter((_, i) => i !== index) || []
    }));
  };

  const handleStepSubmit = (stepId: VerificationType) => {
    const data = {
      files: uploadedFiles[stepId] || [],
      formData: formData[stepId] || {},
    };
    
    onStepComplete(stepId, data);
    
    // Move to next step
    const currentIndex = verificationSteps.findIndex(s => s.id === stepId);
    if (currentIndex < verificationSteps.length - 1) {
      setActiveStep(verificationSteps[currentIndex + 1].id);
    }
  };

  const updateFormData = (stepId: string, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [stepId]: {
        ...prev[stepId],
        [field]: value,
      }
    }));
  };

  const renderIdentityVerification = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <label className="text-sm font-bold text-blue-400 uppercase tracking-widest">
            First Name
          </label>
          <input
            type="text"
            placeholder="Enter your first name"
            value={formData.identity?.firstName || ''}
            onChange={(e) => updateFormData('identity', 'firstName', e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
          />
        </div>
        
        <div className="space-y-3">
          <label className="text-sm font-bold text-blue-400 uppercase tracking-widest">
            Last Name
          </label>
          <input
            type="text"
            placeholder="Enter your last name"
            value={formData.identity?.lastName || ''}
            onChange={(e) => updateFormData('identity', 'lastName', e.target.value)}
            className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-blue-400 uppercase tracking-widest">
          Date of Birth
        </label>
        <input
          type="date"
          value={formData.identity?.dateOfBirth || ''}
          onChange={(e) => updateFormData('identity', 'dateOfBirth', e.target.value)}
          className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-blue-400 uppercase tracking-widest">
          Government ID Type
        </label>
        <select
          value={formData.identity?.idType || ''}
          onChange={(e) => updateFormData('identity', 'idType', e.target.value)}
          className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
        >
          <option value="">Select ID Type</option>
          <option value="national_id">National ID Card</option>
          <option value="passport">Passport</option>
          <option value="drivers_license">Driver's License</option>
          <option value="voter_id">Voter ID Card</option>
        </select>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-bold text-blue-400 uppercase tracking-widest">
          Upload ID Document
        </label>
        <div className="border-2 border-dashed border-gray-500 rounded-xl p-8 text-center">
          <Camera size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-400 mb-4">Upload clear photos of both sides of your ID</p>
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => handleFileUpload('identity', e.target.files)}
            className="hidden"
            id="identity-upload"
          />
          <label
            htmlFor="identity-upload"
            className="px-6 py-3 bg-blue-500 text-white rounded-xl font-bold cursor-pointer hover:bg-blue-600 transition-colors"
          >
            Choose Files
          </label>
        </div>
        
        {uploadedFiles.identity && uploadedFiles.identity.length > 0 && (
          <div className="grid grid-cols-2 gap-4">
            {uploadedFiles.identity.map((file, index) => (
              <div key={index} className="relative">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`ID ${index + 1}`}
                  className="w-full h-32 object-cover rounded-lg border border-white/10"
                />
                <button
                  onClick={() => removeFile('identity', index)}
                  className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle size={20} className="text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-amber-400 mb-1">Important Notes:</p>
            <ul className="text-amber-300 space-y-1 text-xs">
              <li>• Ensure all information is clearly visible</li>
              <li>• Photos should be well-lit and in focus</li>
              <li>• Document must be current and not expired</li>
              <li>• Processing typically takes 1-3 business days</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPhoneVerification = () => (
    <div className="space-y-6">
      <div className="space-y-3">
        <label className="text-sm font-bold text-purple-400 uppercase tracking-widest">
          Phone Number
        </label>
        <div className="flex gap-3">
          <select className="px-4 py-3 bg-slate-800 border border-white/10 rounded-xl">
            <option value="+233">🇬🇭 +233</option>
            <option value="+234">🇳🇬 +234</option>
            <option value="+254">🇰🇪 +254</option>
            <option value="+27">🇿🇦 +27</option>
          </select>
          <input
            type="tel"
            placeholder="Enter phone number"
            value={formData.phone?.number || ''}
            onChange={(e) => updateFormData('phone', 'number', e.target.value)}
            className="flex-1 px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
          />
        </div>
      </div>

      <button
        onClick={() => {/* Send SMS code logic */}}
        className="w-full py-3 bg-purple-500 text-white rounded-xl font-bold hover:bg-purple-600 transition-colors"
      >
        Send Verification Code
      </button>

      <div className="space-y-3">
        <label className="text-sm font-bold text-purple-400 uppercase tracking-widest">
          Verification Code
        </label>
        <input
          type="text"
          placeholder="Enter 6-digit code"
          maxLength={6}
          value={formData.phone?.code || ''}
          onChange={(e) => updateFormData('phone', 'code', e.target.value)}
          className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl text-center text-2xl tracking-widest"
        />
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (activeStep) {
      case 'identity':
        return renderIdentityVerification();
      case 'phone':
        return renderPhoneVerification();
      case 'address':
        return (
          <div className="space-y-4">
            <p className="text-gray-400">Upload a recent utility bill, bank statement, or government letter showing your address.</p>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => handleFileUpload('address', e.target.files)}
              className="w-full px-4 py-3 bg-slate-800 border border-white/10 rounded-xl"
            />
          </div>
        );
      default:
        return (
          <div className="text-center py-12">
            <CheckCircle size={64} className="mx-auto text-green-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Verification Step</h3>
            <p className="text-gray-400">This verification step is coming soon.</p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <Shield size={64} className="mx-auto text-blue-400 mb-4" />
        <h1 className="text-3xl font-bold mb-2">Account Verification</h1>
        <p className="text-gray-400">
          Complete verification to unlock higher trading limits and build trust
        </p>
      </div>

      {/* Progress Steps */}
      <div className="glass-card p-6 rounded-3xl">
        <div className="flex items-center justify-between mb-8">
          {verificationSteps.map((step, index) => (
            <div
              key={step.id}
              className={`flex items-center ${index < verificationSteps.length - 1 ? 'flex-1' : ''}`}
            >
              <button
                onClick={() => setActiveStep(step.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all ${
                  activeStep === step.id 
                    ? 'bg-white/10 border border-white/20' 
                    : 'hover:bg-white/5'
                } ${
                  step.status === 'approved' ? 'text-green-400' :
                  step.status === 'rejected' ? 'text-red-400' :
                  step.status === 'in_review' ? 'text-amber-400' : 'text-gray-400'
                }`}
              >
                <div className="relative">
                  {step.icon}
                  {step.status === 'approved' && (
                    <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <span className="text-xs font-bold text-center">{step.title}</span>
                {step.required && (
                  <span className="text-xs text-red-400">Required</span>
                )}
              </button>
              
              {index < verificationSteps.length - 1 && (
                <div className="flex-1 h-px bg-gradient-to-r from-gray-600 to-transparent mx-4" />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className="space-y-6">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-2">
              {verificationSteps.find(s => s.id === activeStep)?.title}
            </h2>
            <p className="text-gray-400">
              {verificationSteps.find(s => s.id === activeStep)?.description}
            </p>
          </div>

          {renderStepContent()}

          <div className="flex gap-4 pt-6 border-t border-white/10">
            <button
              onClick={() => {
                const currentIndex = verificationSteps.findIndex(s => s.id === activeStep);
                if (currentIndex > 0) {
                  setActiveStep(verificationSteps[currentIndex - 1].id);
                }
              }}
              disabled={verificationSteps.findIndex(s => s.id === activeStep) === 0}
              className="px-6 py-3 glass-button rounded-xl font-bold disabled:opacity-50"
            >
              Previous
            </button>
            
            <button
              onClick={() => handleStepSubmit(activeStep)}
              className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-bold hover:bg-blue-600 transition-colors"
            >
              Submit & Continue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserVerification;