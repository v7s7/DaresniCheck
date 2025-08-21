import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { NavigationHeader } from "@/components/NavigationHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export default function StudentDashboard() {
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

  const { data: bookings = [], isLoading: bookingsLoading } = useQuery({
    queryKey: ['/api/bookings/student'],
    enabled: isAuthenticated && user?.role === 'student',
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'student') {
    return null;
  }

  const upcomingBookings = bookings.filter((booking: any) => 
    ['pending', 'approved'].includes(booking.status) && new Date(booking.startAt) > new Date()
  );

  const pastBookings = bookings.filter((booking: any) => 
    booking.status === 'completed' || new Date(booking.startAt) <= new Date()
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      case 'cancelled_student':
      case 'cancelled_tutor': return 'bg-red-100 text-red-800';
      case 'rejected': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600">Manage your bookings and track your progress</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="upcoming" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="upcoming">Upcoming Sessions</TabsTrigger>
                <TabsTrigger value="history">Session History</TabsTrigger>
                <TabsTrigger value="payments">Payments</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="upcoming" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {bookingsLoading ? (
                      <div className="space-y-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="animate-pulse border rounded-lg p-4">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                              <div className="space-y-2 flex-1">
                                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : upcomingBookings.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-gray-500 mb-4">No upcoming sessions</p>
                        <Link href="/">
                          <Button>Find Tutors</Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {upcomingBookings.map((booking: any) => (
                          <div key={booking.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <img 
                                  src={`https://ui-avatars.com/api/?name=${booking.tutorName}&background=4F46E5&color=fff`}
                                  alt={booking.tutorName}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                                <div>
                                  <h3 className="font-semibold">{booking.subjectName} with {booking.tutorName}</h3>
                                  <p className="text-sm text-gray-600">
                                    {new Date(booking.startAt).toLocaleDateString()} at {' '}
                                    {new Date(booking.startAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {' '}
                                    {new Date(booking.endAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                  <Badge className={getStatusColor(booking.status)}>
                                    {booking.status.replace('_', ' ')}
                                  </Badge>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                {booking.status === 'pending' && (
                                  <Button variant="outline" size="sm">Cancel</Button>
                                )}
                                {booking.status === 'approved' && new Date(booking.startAt) <= new Date() && (
                                  <Button size="sm">Join Session</Button>
                                )}
                                {booking.status === 'approved' && new Date(booking.startAt) > new Date() && (
                                  <Button variant="outline" size="sm">Reschedule</Button>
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

              <TabsContent value="history" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Session History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {pastBookings.length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No past sessions</p>
                    ) : (
                      <div className="space-y-4">
                        {pastBookings.map((booking: any) => (
                          <div key={booking.id} className="border rounded-lg p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-4">
                                <img 
                                  src={`https://ui-avatars.com/api/?name=${booking.tutorName}&background=4F46E5&color=fff`}
                                  alt={booking.tutorName}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                                <div>
                                  <h3 className="font-semibold">{booking.subjectName} with {booking.tutorName}</h3>
                                  <p className="text-sm text-gray-600">
                                    {new Date(booking.startAt).toLocaleDateString()}
                                  </p>
                                  <Badge className={getStatusColor(booking.status)}>
                                    {booking.status.replace('_', ' ')}
                                  </Badge>
                                </div>
                              </div>
                              {booking.status === 'completed' && (
                                <Button variant="outline" size="sm">Leave Review</Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="payments">
                <Card>
                  <CardHeader>
                    <CardTitle>Payment History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500 text-center py-8">Payment history will be displayed here</p>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings">
                <Card>
                  <CardHeader>
                    <CardTitle>Account Settings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-500 text-center py-8">Account settings will be displayed here</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Sessions Completed</span>
                    <span className="font-semibold">{pastBookings.filter((b: any) => b.status === 'completed').length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Hours Learned</span>
                    <span className="font-semibold">
                      {Math.round(pastBookings
                        .filter((b: any) => b.status === 'completed')
                        .reduce((total: number, b: any) => total + (b.durationMinutes / 60), 0) * 10) / 10}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Subjects</span>
                    <span className="font-semibold">
                      {new Set(bookings.map((b: any) => b.subjectCode)).size}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-primary to-purple-600 text-white">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Need Help with Another Subject?</h3>
                <p className="text-blue-100 text-sm mb-4">Explore our network of expert tutors</p>
                <Link href="/">
                  <Button className="bg-white text-primary hover:bg-gray-100">
                    Find Tutors
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
