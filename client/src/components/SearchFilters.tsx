import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

interface SearchFiltersProps {
  onSearch?: (filters: {
    subject?: string;
    priceRange?: string;
    minRating?: number;
  }) => void;
}

const SUBJECT_OPTIONS = [
  { code: 'math.algebra', name: 'Algebra', category: 'Mathematics' },
  { code: 'math.calculus', name: 'Calculus', category: 'Mathematics' },
  { code: 'math.statistics', name: 'Statistics', category: 'Mathematics' },
  { code: 'eng.grammar', name: 'English Grammar', category: 'English' },
  { code: 'eng.writing', name: 'Essay Writing', category: 'English' },
  { code: 'science.physics', name: 'Physics', category: 'Science' },
  { code: 'science.chemistry', name: 'Chemistry', category: 'Science' },
  { code: 'science.biology', name: 'Biology', category: 'Science' },
];

export function SearchFilters({ onSearch }: SearchFiltersProps) {
  const [subject, setSubject] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<string>("all");
  const [minRating, setMinRating] = useState<string>("all");

  const handleSearch = () => {
    const filters: any = {};
    
    if (subject && subject !== "all") filters.subject = subject;
    if (priceRange && priceRange !== "all") filters.priceRange = priceRange;
    if (minRating && minRating !== "all") filters.minRating = parseFloat(minRating);
    
    onSearch?.(filters);
  };

  return (
    <section className="bg-white py-12 -mt-8 relative z-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="shadow-lg border border-gray-200">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-center">Find Your Ideal Tutor</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <Select value={subject} onValueChange={setSubject}>
                  <SelectTrigger className="w-full border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {SUBJECT_OPTIONS.map((subject) => (
                      <SelectItem key={subject.code} value={subject.code}>
                        {subject.name} ({subject.category})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                <Select value={priceRange} onValueChange={setPriceRange}>
                  <SelectTrigger className="w-full border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent">
                    <SelectValue placeholder="Any Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Price</SelectItem>
                    <SelectItem value="10-20">$10-20/hour</SelectItem>
                    <SelectItem value="20-40">$20-40/hour</SelectItem>
                    <SelectItem value="40-60">$40-60/hour</SelectItem>
                    <SelectItem value="60+">$60+/hour</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                <Select value={minRating} onValueChange={setMinRating}>
                  <SelectTrigger className="w-full border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent">
                    <SelectValue placeholder="Any Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Any Rating</SelectItem>
                    <SelectItem value="4.5">4.5+ Stars</SelectItem>
                    <SelectItem value="4.0">4.0+ Stars</SelectItem>
                    <SelectItem value="3.5">3.5+ Stars</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-end">
                <Button 
                  onClick={handleSearch}
                  className="w-full bg-primary hover:bg-blue-700 text-white font-semibold transition-colors"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Search
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
