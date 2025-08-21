import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Plus, X, Clock } from "lucide-react";

interface TimeSlot {
  startTime: string;
  endTime: string;
}

interface WeeklyAvailabilityProps {
  availability: Array<{
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    slotIncrement: number;
  }>;
}

export function WeeklyAvailabilityEditor({ availability }: WeeklyAvailabilityProps) {
  const { toast } = useToast();
  const [weeklySlots, setWeeklySlots] = useState<Record<number, TimeSlot[]>>({
    0: [], // Sunday
    1: [], // Monday
    2: [], // Tuesday
    3: [], // Wednesday
    4: [], // Thursday
    5: [], // Friday
    6: [], // Saturday
  });

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  // Initialize slots from availability data
  useEffect(() => {
    const slots: Record<number, TimeSlot[]> = {
      0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: []
    };

    availability.forEach(slot => {
      if (!slots[slot.dayOfWeek]) slots[slot.dayOfWeek] = [];
      slots[slot.dayOfWeek].push({
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
    });

    setWeeklySlots(slots);
  }, [availability]);

  const saveAvailabilityMutation = useMutation({
    mutationFn: async (availabilityData: any[]) => {
      await apiRequest("PUT", "/api/availability", { availability: availabilityData });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/availability'] });
      toast({
        title: "Success",
        description: "Availability updated successfully",
      });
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
        description: "Failed to update availability",
        variant: "destructive",
      });
    },
  });

  const addTimeSlot = (dayOfWeek: number) => {
    setWeeklySlots(prev => ({
      ...prev,
      [dayOfWeek]: [...prev[dayOfWeek], { startTime: '09:00', endTime: '12:00' }]
    }));
  };

  const removeTimeSlot = (dayOfWeek: number, index: number) => {
    setWeeklySlots(prev => ({
      ...prev,
      [dayOfWeek]: prev[dayOfWeek].filter((_, i) => i !== index)
    }));
  };

  const updateTimeSlot = (dayOfWeek: number, index: number, field: 'startTime' | 'endTime', value: string) => {
    setWeeklySlots(prev => ({
      ...prev,
      [dayOfWeek]: prev[dayOfWeek].map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const handleSave = () => {
    const availabilityData = Object.entries(weeklySlots).flatMap(([day, slots]) =>
      slots.map(slot => ({
        dayOfWeek: parseInt(day),
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotIncrement: 30, // Default 30-minute slots
      }))
    );

    saveAvailabilityMutation.mutate(availabilityData);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Weekly Availability</h3>
          <p className="text-sm text-gray-600">Set your regular weekly schedule</p>
        </div>
        <Button 
          onClick={handleSave}
          disabled={saveAvailabilityMutation.isPending}
          className="bg-primary hover:bg-blue-700"
        >
          {saveAvailabilityMutation.isPending ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <div className="space-y-4">
        {dayNames.map((dayName, dayOfWeek) => (
          <Card key={dayOfWeek}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium">{dayName}</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => addTimeSlot(dayOfWeek)}
                  className="h-8 w-8 p-0"
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {weeklySlots[dayOfWeek].length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No availability set for this day
                </p>
              ) : (
                <div className="space-y-3">
                  {weeklySlots[dayOfWeek].map((slot, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="flex items-center space-x-2 flex-1">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <Label className="sr-only">Start time</Label>
                        <Input
                          type="time"
                          value={slot.startTime}
                          onChange={(e) => updateTimeSlot(dayOfWeek, index, 'startTime', e.target.value)}
                          className="w-28"
                        />
                        <span className="text-gray-500">to</span>
                        <Label className="sr-only">End time</Label>
                        <Input
                          type="time"
                          value={slot.endTime}
                          onChange={(e) => updateTimeSlot(dayOfWeek, index, 'endTime', e.target.value)}
                          className="w-28"
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeTimeSlot(dayOfWeek, index)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <Clock className="h-5 w-5 text-blue-400" />
          </div>
          <div className="ml-3">
            <h4 className="text-sm font-medium text-blue-800">Availability Tips</h4>
            <div className="mt-1 text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Set regular weekly hours that work best for you</li>
                <li>Students will see available slots based on your schedule</li>
                <li>You can add multiple time blocks per day</li>
                <li>Make sure to account for breaks between sessions</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
