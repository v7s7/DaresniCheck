import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Calendar, Clock, CreditCard, User, X } from "lucide-react";

interface BookingWizardProps {
  tutor: {
    id: string;
    firstName: string;
    lastName: string;
    subjects?: Array<{
      id: string;
      name: string;
      code: string;
      pricePerHour: string;
    }>;
  };
  onClose: () => void;
  onSuccess: () => void;
}

interface BookingFormData {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  pricePerHour: number;
  date: string;
  startTime: string;
  durationMinutes: number;
  notes: string;
}


export function BookingWizard({ tutor, onClose, onSuccess }: BookingWizardProps) {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<BookingFormData>({
    subjectId: '',
    subjectCode: '',
    subjectName: '',
    pricePerHour: 0,
    date: '',
    startTime: '',
    durationMinutes: 60,
    notes: '',
  });

  const steps = [
    { number: 1, title: 'Select Subject', icon: User },
    { number: 2, title: 'Choose Time', icon: Calendar },
  ];

  const createBookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest("POST", "/api/bookings", bookingData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Booking Created",
        description: "Your booking request has been sent to the tutor!",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      onSuccess();
      onClose();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create booking",
        variant: "destructive",
      });
    },
  });

  const handleSubjectSelect = (subject: any) => {
    setFormData(prev => ({
      ...prev,
      subjectId: subject.id,
      subjectCode: subject.code,
      subjectName: subject.name,
      pricePerHour: parseFloat(subject.pricePerHour),
    }));
  };

  const handleNext = () => {
    if (currentStep === 1 && !formData.subjectId) {
      toast({
        title: "Subject Required",
        description: "Please select a subject to continue",
        variant: "destructive",
      });
      return;
    }

    if (currentStep === 2) {
      if (!formData.date || !formData.startTime) {
        toast({
          title: "Time Required",
          description: "Please select a date and time to continue",
          variant: "destructive",
        });
        return;
      }

      // Create booking
      const startDateTime = new Date(`${formData.date}T${formData.startTime}`);
      const endDateTime = new Date(startDateTime.getTime() + formData.durationMinutes * 60000);

      const bookingData = {
        tutorId: tutor.id,
        tutorName: `${tutor.firstName} ${tutor.lastName}`,
        subjectCode: formData.subjectCode,
        subjectName: formData.subjectName,
        pricePerHour: formData.pricePerHour.toString(),
        durationMinutes: formData.durationMinutes,
        startAt: startDateTime.toISOString(),
        endAt: endDateTime.toISOString(),
        notes: formData.notes,
      };

      createBookingMutation.mutate(bookingData);
      return;
    }

    setCurrentStep(prev => prev + 1);
  };

  const handleBack = () => {
    setCurrentStep(prev => prev - 1);
  };


  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>Book a Session</span>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
          <p className="text-sm text-gray-600">
            Complete your booking with {tutor.firstName} {tutor.lastName} in 2 easy steps
          </p>
        </DialogHeader>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 px-4">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                currentStep >= step.number 
                  ? 'bg-primary text-white' 
                  : 'bg-gray-300 text-gray-600'
              }`}>
                <step.icon className="w-5 h-5" />
              </div>
              <span className={`ml-3 font-medium ${
                currentStep >= step.number ? 'text-primary' : 'text-gray-500'
              }`}>
                {step.title}
              </span>
              {index < steps.length - 1 && (
                <div className={`mx-6 h-0.5 w-16 ${
                  currentStep > step.number ? 'bg-primary' : 'bg-gray-300'
                }`} />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Subject Selection */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">What would you like to learn?</h3>
              {tutor.subjects?.length === 0 ? (
                <p className="text-gray-500">This tutor hasn't configured any subjects yet.</p>
              ) : (
                <div className="grid gap-4">
                  {tutor.subjects?.map((subject) => (
                    <div
                      key={subject.id}
                      onClick={() => handleSubjectSelect(subject)}
                      className={`border-2 rounded-lg p-4 cursor-pointer transition-colors ${
                        formData.subjectId === subject.id
                          ? 'border-primary bg-blue-50'
                          : 'border-gray-200 hover:border-primary'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">{subject.name}</h4>
                          <p className="text-sm text-gray-600">{subject.code}</p>
                        </div>
                        <div className="text-xl font-bold text-primary">
                          ${subject.pricePerHour}/hr
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 2: Time Selection */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">Select your preferred time</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="date" className="block text-sm font-medium text-gray-700 mb-2">
                    Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full"
                  />
                </div>
                <div>
                  <Label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-2">
                    Duration
                  </Label>
                  <Select 
                    value={formData.durationMinutes.toString()} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, durationMinutes: parseInt(value) }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="60">1 hour</SelectItem>
                      <SelectItem value="90">1.5 hours</SelectItem>
                      <SelectItem value="120">2 hours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="mt-6">
                <Label htmlFor="startTime" className="block text-sm font-medium text-gray-700 mb-3">
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                  className="w-40"
                />
              </div>

              <div className="mt-6">
                <Label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Notes (Optional)
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any specific topics or goals you'd like to focus on..."
                  rows={3}
                />
              </div>

              {/* Booking Summary */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-semibold mb-2">Booking Summary</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Subject:</span>
                    <span>{formData.subjectName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Duration:</span>
                    <span>{formData.durationMinutes / 60} hour(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rate:</span>
                    <span>${formData.pricePerHour}/hour</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Session Cost:</span>
                    <span>${(formData.pricePerHour * (formData.durationMinutes / 60)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base border-t pt-1">
                    <span>Total Session Cost:</span>
                    <span>${(formData.pricePerHour * (formData.durationMinutes / 60)).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}


        {/* Navigation */}
        <div className="flex justify-between pt-6 border-t border-gray-200">
          <Button 
            variant="outline" 
            onClick={currentStep === 1 ? onClose : handleBack}
            disabled={createBookingMutation.isPending}
          >
            {currentStep === 1 ? 'Cancel' : 'Back'}
          </Button>
          
          {currentStep < 2 && (
            <Button 
              onClick={handleNext}
              disabled={createBookingMutation.isPending}
              className="bg-primary hover:bg-blue-700"
            >
              Continue
            </Button>
          )}
          
          {currentStep === 2 && (
            <Button 
              onClick={handleNext}
              disabled={createBookingMutation.isPending}
              className="bg-primary hover:bg-blue-700"
            >
              {createBookingMutation.isPending ? 'Creating Booking...' : 'Create Booking'}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
