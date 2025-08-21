import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { NavigationHeader } from "@/components/NavigationHeader";
import { BookingWizard } from "@/components/BookingWizard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Star, Clock, Users, BookOpen } from "lucide-react";
import { useState } from "react";

export default function TutorProfile() {
  const { toast } = useToast();
  const { isAuthenticated, user } = useAuth();
  const [, params] = useRoute("/tutors/:id");
  const [showBookingWizard, setShowBookingWizard] = useState(false);

  const tutorId = params?.id;

  const { data: tutor, isLoading } = useQuery<{
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    bio?: string;
    rating?: string;
    ratingCount?: number;
    location?: string;
    profileImageUrl?: string;
    subjects?: Array<{
      id: string;
      name: string;
      code: string;
      pricePerHour: string;
    }>;
    reviews?: Array<{
      id: string;
      rating: number;
      comment?: string;
      createdAt: string;
    }>;
  }>({
    queryKey: ['/api/tutors', tutorId],
    enabled: !!tutorId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationHeader />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Tutor Not Found</h2>
              <p className="text-gray-600">The tutor you're looking for doesn't exist or has been removed.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const handleBookNow = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to book a session",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    if (user?.role !== 'student') {
      toast({
        title: "Student Account Required",
        description: "Only students can book tutoring sessions",
        variant: "destructive",
      });
      return;
    }

    setShowBookingWizard(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <NavigationHeader />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Profile Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Header */}
            <Card>
              <CardContent className="p-8">
                <div className="flex items-start space-x-6">
                  <Avatar className="w-24 h-24">
                    <AvatarImage 
                      src={tutor.profileImageUrl || `https://ui-avatars.com/api/?name=${tutor.firstName} ${tutor.lastName}&background=4F46E5&color=fff&size=150`}
                      alt={`${tutor.firstName} ${tutor.lastName}`}
                    />
                    <AvatarFallback className="text-2xl">
                      {tutor.firstName?.[0]}{tutor.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                      {tutor.firstName} {tutor.lastName}
                    </h1>
                    
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="flex items-center">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-5 h-5 ${
                              i < Math.floor(parseFloat(tutor.rating || '0')) 
                                ? 'text-yellow-400 fill-current' 
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="ml-2 text-gray-600">
                          {tutor.rating || '0'} ({tutor.ratingCount || 0} reviews)
                        </span>
                      </div>
                      
                      {tutor.location && (
                        <span className="text-gray-500">📍 {tutor.location}</span>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {tutor.subjects?.map((subject: any) => (
                        <Badge key={subject.id} variant="secondary">
                          {subject.name}
                        </Badge>
                      ))}
                    </div>

                    <p className="text-gray-700 leading-relaxed">
                      {tutor.bio || "This tutor hasn't added a bio yet."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subjects & Pricing */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" />
                  Subjects & Pricing
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tutor.subjects?.length === 0 ? (
                  <p className="text-gray-500">No subjects configured</p>
                ) : (
                  <div className="grid md:grid-cols-2 gap-4">
                    {tutor.subjects?.map((subject: any) => (
                      <div key={subject.id} className="border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer">
                        <div className="flex justify-between items-center">
                          <div>
                            <h3 className="font-semibold">{subject.name}</h3>
                            <p className="text-sm text-gray-600">{subject.code}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-primary">
                              ${subject.pricePerHour}/hr
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Student Reviews
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tutor.reviews?.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No reviews yet</p>
                ) : (
                  <div className="space-y-6">
                    {tutor.reviews?.slice(0, 5).map((review: any) => (
                      <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`w-4 h-4 ${
                                    i < review.rating 
                                      ? 'text-yellow-400 fill-current' 
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="ml-2 font-medium">Anonymous Student</span>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {review.comment && (
                          <p className="text-gray-700">{review.comment}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Booking Card */}
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Book a Session</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-2">Starting from</p>
                  <p className="text-3xl font-bold text-primary">
                    ${Math.min(...(tutor.subjects?.map((s: any) => parseFloat(s.pricePerHour)) || [0]))}/hr
                  </p>
                </div>
                
                <Button 
                  className="w-full" 
                  size="lg"
                  onClick={handleBookNow}
                >
                  Book Now
                </Button>
                
                <div className="text-xs text-gray-500 text-center">
                  <p>✓ Instant booking confirmation</p>
                  <p>✓ 24/7 customer support</p>
                  <p>✓ Money-back guarantee</p>
                </div>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 flex items-center">
                    <Clock className="w-4 h-4 mr-2" />
                    Response time
                  </span>
                  <span className="font-semibold">Within 2 hours</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 flex items-center">
                    <Users className="w-4 h-4 mr-2" />
                    Students taught
                  </span>
                  <span className="font-semibold">{tutor.ratingCount || 0}+</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 flex items-center">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Subjects
                  </span>
                  <span className="font-semibold">{tutor.subjects?.length || 0}</span>
                </div>
              </CardContent>
            </Card>

            {/* Availability Preview */}
            <Card>
              <CardHeader>
                <CardTitle>This Week's Availability</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
                    <div key={day} className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">{day}</span>
                      <span className="text-green-600">Available</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  View full calendar when booking
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Booking Wizard Modal */}
      {showBookingWizard && (
        <BookingWizard 
          tutor={tutor}
          onClose={() => setShowBookingWizard(false)}
          onSuccess={() => {
            setShowBookingWizard(false);
            toast({
              title: "Booking Requested",
              description: "Your booking request has been sent to the tutor",
            });
          }}
        />
      )}
    </div>
  );
}
