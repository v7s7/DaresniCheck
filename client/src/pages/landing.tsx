import { NavigationHeader } from "@/components/NavigationHeader";
import { SearchFilters } from "@/components/SearchFilters";
import { TutorCard } from "@/components/TutorCard";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

export default function Landing() {
  const { data: tutors = [] } = useQuery({
    queryKey: ['/api/tutors'],
  });

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <NavigationHeader />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary to-purple-700 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl font-bold leading-tight mb-6">Find Your Perfect Tutor</h1>
              <p className="text-xl text-blue-100 mb-8">
                Connect with expert tutors for personalized learning. Book sessions, track progress, and achieve your academic goals.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" variant="secondary" className="bg-white text-primary hover:bg-gray-100">
                  Find a Tutor
                </Button>
                <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-primary">
                  Become a Tutor
                </Button>
              </div>
            </div>
            <div className="hidden md:block">
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Students and tutors collaborating" 
                className="rounded-2xl shadow-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Search Filters */}
      <SearchFilters />

      {/* Featured Tutors */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Tutors</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {tutors.slice(0, 6).map((tutor: any) => (
              <TutorCard key={tutor.id} tutor={tutor} />
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="text-2xl font-bold mb-4">TutorConnect</div>
              <p className="text-gray-400 text-sm">
                Connecting students with expert tutors for personalized learning experiences.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Students</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Find Tutors</a></li>
                <li><a href="#" className="hover:text-white">Book Sessions</a></li>
                <li><a href="#" className="hover:text-white">Student Resources</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">For Tutors</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Become a Tutor</a></li>
                <li><a href="#" className="hover:text-white">Tutor Guidelines</a></li>
                <li><a href="#" className="hover:text-white">Support</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2024 TutorConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
