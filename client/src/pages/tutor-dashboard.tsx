import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { NavigationHeader } from "@/components/NavigationHeader";
import { WeeklyAvailabilityEditor } from "@/components/WeeklyAvailabilityEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Booking, Subject, WeeklyAvailability } from "@shared/schema";

export default function TutorDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: pendingBookings = [], isLoading: pendingLoading } = useQuery<Booking[]>({
    queryKey: ['/api/bookings/pending'],
    enabled: isAuthenticated && user?.role === 'tutor',
  });

  const { data: upcomingBookings = [] } = useQuery<Booking[]>({
    queryKey: ['/api/bookings/tutor'],
    enabled: isAuthenticated && user?.role === 'tutor',
  });

  const { data: availability = [] } = useQuery<WeeklyAvailability[]>({
    queryKey: ['/api/availability', user?.id],
    enabled: isAuthenticated && user?.role === 'tutor' && !!user?.id,
  });

  const { data: subjects = [] } = useQuery<Subject[]>({
    queryKey: ['/api/subjects', user?.id],
    enabled: isAuthenticated && user?.role === 'tutor' && !!user?.id,
  });

  const approveBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      await apiRequest("PUT", `/api/bookings/${bookingId}/approve`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bookings/tutor'] });
      toast({
        title: "Success",
        description: "Booking approved successfully",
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
        description: "Failed to approve booking",
        variant: "destructive",
      });
    },
  });

  const rejectBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      await apiRequest("PUT", `/api/bookings/${bookingId}/reject`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings/pending'] });
      toast({
        title: "Success",
        description: "Booking rejected",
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
        description: "Failed to reject booking",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'tutor') {
    return null;
  }

  const upcomingApproved = upcomingBookings.filter((booking: any) => 
    booking.status === 'approved' && new Date(booking.startAt) > new Date()
  );

  const completedBookings = upcomingBookings.filter((booking: any) => booking.status === 'completed');
  const totalEarnings = completedBookings.reduce((total: number, booking: any) => 
    total + parseFloat(booking.transferAmount || '0'), 0
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tutor Dashboard</h1>
          <p className="text-gray-600">Manage your sessions and availability</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="requests" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="requests">Booking Requests</TabsTrigger>
                <TabsTrigger value="upcoming">Upcoming Sessions</TabsTrigger>
                <TabsTrigger value="availability">Availability</TabsTrigger>
                <TabsTrigger value="subjects">Subjects & Pricing</TabsTrigger>
                <TabsTrigger value="earnings">Earnings</TabsTrigger>
              </TabsList>

              <TabsContent value="requests">
                <Card>
                  <CardHeader>
                    <CardTitle>New Booking Requests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pendingLoading ? (
                      <div className="space-y-4">
                        {[...Array(2)].map((_, i) => (
                          <div key={i} className="animate-pulse border rounded-lg p-4">
                            <div className="space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : pendingBookings.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No pending booking requests</p>
                    ) : (
                      <div className="space-y-4">
                        {pendingBookings.map((booking: any) => (
                          <div key={booking.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold">{booking.subjectName} Session Request</h3>
                                <p className="text-sm text-gray-600">From: {booking.studentName}</p>
                                <p className="text-sm text-gray-600">
                                  Time: {new Date(booking.startAt).toLocaleDateString()} at {' '}
                                  {new Date(booking.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                                  {new Date(booking.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                                <p className="text-sm text-gray-600">Subject: {booking.subjectName}</p>
                                <p className="text-sm text-green-600 font-medium">
                                  Earnings: ${booking.transferAmount || booking.totalAmount}
                                </p>
                              </div>
                              <div className="flex space-x-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => rejectBookingMutation.mutate(booking.id)}
                                  disabled={rejectBookingMutation.isPending}
                                >
                                  Decline
                                </Button>
                                <Button 
                                  size="sm"
                                  className="bg-success hover:bg-green-600"
                                  onClick={() => approveBookingMutation.mutate(booking.id)}
                                  disabled={approveBookingMutation.isPending}
                                >
                                  Accept
                                </Button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="upcoming">
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {upcomingApproved.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No upcoming sessions</p>
                    ) : (
                      <div className="space-y-4">
                        {upcomingApproved.map((booking: any) => (
                          <div key={booking.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold">{booking.subjectName} with {booking.studentName}</h3>
                                <p className="text-sm text-gray-600">
                                  {new Date(booking.startAt).toLocaleDateString()} at {' '}
                                  {new Date(booking.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                                  {new Date(booking.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                                <Badge className="bg-green-100 text-green-800">Confirmed</Badge>
                              </div>
                              <div className="flex space-x-2">
                                <Button variant="outline" size="sm">Message Student</Button>
                                {new Date(booking.startAt) <= new Date() && (
                                  <Button size="sm">Start Session</Button>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="availability">
                <Card>
                  <CardHeader>
                    <CardTitle>Weekly Availability</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <WeeklyAvailabilityEditor availability={availability.map(item => ({
                      ...item,
                      slotIncrement: item.slotIncrement ?? 30
                    }))} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="subjects">
                <Card>
                  <CardHeader>
                    <CardTitle>Subjects & Pricing</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {subjects.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500 mb-4">No subjects configured</p>
                        <Button>Add Subject</Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {subjects.map((subject: any) => (
                          <div key={subject.id} className="flex justify-between items-center p-4 border rounded-lg">
                            <div>
                              <h3 className="font-semibold">{subject.name}</h3>
                              <p className="text-sm text-gray-600">Code: {subject.code}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold">${subject.pricePerHour}/hr</p>
                              <Button variant="outline" size="sm">Edit</Button>
                            </div>
                          </div>
                        ))}
                        <Button className="w-full">Add New Subject</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="earnings">
                <Card>
                  <CardHeader>
                    <CardTitle>Earnings Overview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="text-center p-6 bg-green-50 rounded-lg">
                          <h3 className="text-lg font-semibold text-green-800">Total Earnings</h3>
                          <p className="text-3xl font-bold text-green-600">${totalEarnings.toFixed(2)}</p>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Sessions Completed</span>
                            <span className="font-semibold">{completedBookings.length}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Hours Taught</span>
                            <span className="font-semibold">
                              {Math.round(completedBookings.reduce((total: number, b: any) => 
                                total + (b.durationMinutes / 60), 0) * 10) / 10}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Average Rating</span>
                            <span className="font-semibold">{user.rating || '0'} ⭐</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-4">Recent Earnings</h4>
                        <div className="space-y-2">
                          {completedBookings.slice(0, 5).map((booking: any) => (
                            <div key={booking.id} className="flex justify-between text-sm">
                              <span>{booking.subjectName}</span>
                              <span className="font-medium">${booking.transferAmount || booking.totalAmount}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    <Button className="w-full mt-6 bg-success hover:bg-green-600">
                      Request Payout
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>This Month</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-gray-600">Total Earnings</span>
                      <span className="text-2xl font-bold text-success">${totalEarnings.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sessions Completed</span>
                    <span className="font-semibold">{completedBookings.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Hours Taught</span>
                    <span className="font-semibold">
                      {Math.round(completedBookings.reduce((total: number, b: any) => 
                        total + (b.durationMinutes / 60), 0) * 10) / 10}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Average Rating</span>
                    <span className="font-semibold">{user.rating || '0'} ⭐</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Subjects</CardTitle>
              </CardHeader>
              <CardContent>
                {subjects.length === 0 ? (
                  <p className="text-gray-500 text-sm">No subjects configured</p>
                ) : (
                  <div className="space-y-3">
                    {subjects.slice(0, 3).map((subject: any) => (
                      <div key={subject.id} className="flex justify-between items-center">
                        <span className="text-gray-700">{subject.name}</span>
                        <span className="font-semibold">${subject.pricePerHour}/hr</span>
                      </div>
                    ))}
                  </div>
                )}
                <Button variant="outline" className="w-full mt-4">
                  Manage Subjects
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
