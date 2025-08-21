import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { Link } from "wouter";

interface TutorCardProps {
  tutor: {
    id: string;
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
    bio?: string;
    rating?: string;
    ratingCount?: number;
    subjects?: Array<{
      id: string;
      name: string;
      pricePerHour: string;
    }>;
  };
}

export function TutorCard({ tutor }: TutorCardProps) {
  const minPrice = tutor.subjects?.length 
    ? Math.min(...tutor.subjects.map(s => parseFloat(s.pricePerHour)))
    : 0;

  const rating = parseFloat(tutor.rating || '0');

  return (
    <Card className="hover:shadow-lg transition-shadow border border-gray-100">
      <CardContent className="p-6">
        <div className="flex items-center mb-4">
          <Avatar className="w-16 h-16">
            <AvatarImage 
              src={tutor.profileImageUrl || `https://ui-avatars.com/api/?name=${tutor.firstName} ${tutor.lastName}&background=4F46E5&color=fff&size=100`}
              alt={`${tutor.firstName} ${tutor.lastName}`}
            />
            <AvatarFallback className="text-lg">
              {tutor.firstName?.[0]}{tutor.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          
          <div className="ml-4 flex-1">
            <h3 className="font-semibold text-lg text-gray-900">
              {tutor.firstName} {tutor.lastName}
            </h3>
            <div className="flex items-center">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-4 h-4 ${
                      i < Math.floor(rating) 
                        ? 'text-yellow-400 fill-current' 
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-gray-600 text-sm ml-2">
                {rating.toFixed(1)} ({tutor.ratingCount || 0} reviews)
              </span>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap gap-2 mb-3">
            {tutor.subjects?.slice(0, 2).map((subject) => (
              <Badge key={subject.id} variant="secondary" className="bg-blue-100 text-blue-800">
                {subject.name}
              </Badge>
            ))}
            {tutor.subjects && tutor.subjects.length > 2 && (
              <Badge variant="outline">
                +{tutor.subjects.length - 2} more
              </Badge>
            )}
          </div>
          
          <p className="text-gray-600 text-sm line-clamp-2">
            {tutor.bio || "Experienced tutor ready to help you achieve your academic goals."}
          </p>
        </div>

        <div className="flex justify-between items-center">
          <div className="text-2xl font-bold text-primary">
            ${minPrice}/hr
          </div>
          <Link href={`/tutors/${tutor.id}`}>
            <Button className="bg-primary hover:bg-blue-700">
              Book Now
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
