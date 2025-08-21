import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { NavigationHeader } from "@/components/NavigationHeader";
import { TutorCard } from "@/components/TutorCard";
import { SearchFilters } from "@/components/SearchFilters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();

  // Redirect to home if not authenticated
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

  const { data: tutors = [], isLoading: tutorsLoading } = useQuery({
    queryKey: ['/api/tutors'],
    enabled: isAuthenticated,
  });

  const { data: studentBookings = [] } = useQuery({
    queryKey: ['/api/bookings/student'],
    enabled: isAuthenticated && user?.role === 'student',
  });

  const { data: tutorBookings = [] } = useQuery({
    queryKey: ['/api/bookings/tutor'],
    enabled: isAuthenticated && user?.role === 'tutor',
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect via useEffect
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName || 'User'}!
          </h1>
          <p className="text-gray-600">
            {user?.role === 'student' ? 'Continue your learning journey' : 
             user?.role === 'tutor' ? 'Manage your tutoring sessions' : 
             'Platform administration'}
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {user?.role === 'student' && (
              <>
                <Card className="mb-8">
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="flex gap-4">
                    <Link href="/tutors">
                      <Button>Find Tutors</Button>
                    </Link>
                    <Link href="/dashboard/student">
                      <Button variant="outline">My Bookings</Button>
                    </Link>
                  </CardContent>
                </Card>

                <SearchFilters />

                <section className="mt-8">
                  <h2 className="text-2xl font-bold mb-6">Recommended Tutors</h2>
                  {tutorsLoading ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="bg-white rounded-xl p-6 border animate-pulse">
                          <div className="flex items-center mb-4">
                            <div className="w-16 h-16 bg-gray-200 rounded-full"></div>
                            <div className="ml-4 space-y-2">
                              <div className="h-4 bg-gray-200 rounded w-24"></div>
                              <div className="h-3 bg-gray-200 rounded w-32"></div>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="h-3 bg-gray-200 rounded"></div>
                            <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                      {tutors.slice(0, 4).map((tutor: any) => (
                        <TutorCard key={tutor.id} tutor={tutor} />
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {user?.role === 'tutor' && (
              <div className="space-y-8">
                <Card>
                  <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="flex gap-4">
                    <Link href="/dashboard/tutor">
                      <Button>View Dashboard</Button>
                    </Link>
                    <Link href="/dashboard/tutor/availability">
                      <Button variant="outline">Manage Availability</Button>
                    </Link>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {tutorBookings.length === 0 ? (
                      <p className="text-gray-500">No recent bookings</p>
                    ) : (
                      <div className="space-y-4">
                        {tutorBookings.slice(0, 3).map((booking: any) => (
                          <div key={booking.id} className="flex justify-between items-center p-4 border rounded-lg">
                            <div>
                              <h3 className="font-semibold">{booking.subjectName} with {booking.studentName}</h3>
                              <p className="text-sm text-gray-600">
                                {new Date(booking.startAt).toLocaleDateString()} at {new Date(booking.startAt).toLocaleTimeString()}
                              </p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              booking.status === 'approved' ? 'bg-green-100 text-green-800' :
                              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {user?.role === 'admin' && (
              <Card>
                <CardHeader>
                  <CardTitle>Admin Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-4">
                  <Link href="/dashboard/admin">
                    <Button>Admin Dashboard</Button>
                  </Link>
                  <Button variant="outline">Manage Users</Button>
                  <Button variant="outline">View Reports</Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {user?.role === 'student' && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Upcoming Sessions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {studentBookings.filter((booking: any) => 
                      booking.status === 'approved' && new Date(booking.startAt) > new Date()
                    ).length === 0 ? (
                      <p className="text-gray-500 text-sm">No upcoming sessions</p>
                    ) : (
                      <div className="space-y-3">
                        {studentBookings
                          .filter((booking: any) => booking.status === 'approved' && new Date(booking.startAt) > new Date())
                          .slice(0, 3)
                          .map((booking: any) => (
                            <div key={booking.id} className="p-3 border rounded-lg">
                              <h4 className="font-medium text-sm">{booking.subjectName}</h4>
                              <p className="text-xs text-gray-600">with {booking.tutorName}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(booking.startAt).toLocaleDateString()}
                              </p>
                            </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Your Progress</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Sessions Completed</span>
                        <span className="font-semibold">
                          {studentBookings.filter((b: any) => b.status === 'completed').length}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Total Hours</span>
                        <span className="font-semibold">
                          {Math.round(studentBookings
                            .filter((b: any) => b.status === 'completed')
                            .reduce((total: number, b: any) => total + (b.durationMinutes / 60), 0) * 10) / 10}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {user?.role === 'tutor' && (
              <Card>
                <CardHeader>
                  <CardTitle>This Month</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Sessions</span>
                      <span className="font-semibold">
                        {tutorBookings.filter((b: any) => b.status === 'completed').length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Rating</span>
                      <span className="font-semibold">{user.rating || '0'} ⭐</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Reviews</span>
                      <span className="font-semibold">{user.ratingCount || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
