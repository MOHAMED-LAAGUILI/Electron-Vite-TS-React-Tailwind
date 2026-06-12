import { ChevronLeft, ChevronRight, Heart, Star } from "lucide-react";

import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";

interface ExperienceItem {
   id: string;
   title: string;
   image: string;
   location: string;
   price: number;
   currency?: string;
   rating?: number;
   reviewCount?: number;
   badge?: string;
   date?: string;
}

interface ExperienceGridProps {
   title: string;
   items: ExperienceItem[];
   viewAllHref?: string;
}

const sampleExperiences: ExperienceItem[] = [
   {
      badge: "Original",
      currency: "€",
      date: "Closes May 21",
      id: "1",
      image: "https://images.unsplash.com/photo-1615571022219-eb45cf7faa9d",
      location: "Los Angeles, United States",
      price: 120,
      rating: 4.97,
      reviewCount: 128,
      title: "Become an Otaku Hottie with Megan Thee Stallion",
   },
   {
      badge: "Original",
      currency: "€",
      date: "Closes Today",
      id: "2",
      image: "https://images.unsplash.com/photo-1622127922040-13cab637ee78",
      location: "Kansas City, United States",
      price: 150,
      rating: 4.92,
      reviewCount: 86,
      title: "Spend a Sunday Funday with Patrick Mahomes",
   },
   {
      badge: "Original",
      currency: "€",
      date: "Closed May 17",
      id: "3",
      image: "https://images.unsplash.com/photo-1534430480872-3498386e7856",
      location: "Seoul, South Korea",
      price: 200,
      rating: 4.98,
      reviewCount: 254,
      title: "Celebrate with SEVENTEEN on their 10th anniversary",
   },
   {
      badge: "Original",
      currency: "€",
      id: "4",
      image: "https://images.unsplash.com/photo-1604999333679-b86d54738315",
      location: "Paris, France",
      price: 70,
      rating: 4.97,
      reviewCount: 112,
      title: "Learn the secrets of French pastry with nonnas",
   },
   {
      badge: "Original",
      currency: "€",
      id: "5",
      image: "https://images.unsplash.com/photo-1552733407-5d5c46c3bb3b",
      location: "Paris, France",
      price: 92,
      rating: 4.9,
      reviewCount: 78,
      title: "Uncover the world of cabaret with a burlesque show",
   },
   {
      badge: "Original",
      currency: "€",
      id: "6",
      image: "https://images.unsplash.com/photo-1530789253388-582c481c54b0",
      location: "Paris, France",
      price: 90,
      rating: 4.98,
      reviewCount: 146,
      title: "The Super Powers of Art-family Game at the Louvre",
   },
   {
      badge: "Original",
      currency: "€",
      id: "7",
      image: "https://images.unsplash.com/photo-1608830597604-619220679440",
      location: "Paris, France",
      price: 75,
      rating: 4.95,
      reviewCount: 92,
      title: "Savor tasty vegan pastries with a plant-based pro",
   },
];

const popularExperiences: ExperienceItem[] = [
   {
      badge: "Popular",
      currency: "€",
      id: "p1",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a",
      location: "Paris, France",
      price: 95,
      rating: 4.95,
      reviewCount: 218,
      title: "Learn to bake the French Croissant",
   },
   {
      badge: "Popular",
      currency: "€",
      id: "p2",
      image: "https://images.unsplash.com/photo-1470337458703-46ad1756a187",
      location: "Paris, France",
      price: 74,
      rating: 4.9,
      reviewCount: 165,
      title: "Seek out hidden speakeasy bars in the city",
   },
   {
      badge: "Popular",
      currency: "€",
      id: "p3",
      image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a",
      location: "Versailles, France",
      price: 122,
      rating: 4.97,
      reviewCount: 89,
      title: "Versailles Food and Palace Bike Tour",
   },
   {
      badge: "Popular",
      currency: "€",
      id: "p4",
      image: "https://images.unsplash.com/photo-1549144511-f099e773c147",
      location: "Paris, France",
      price: 25,
      rating: 4.98,
      reviewCount: 345,
      title: "Haunted Paris Tour - Ghosts, Legends, True Crime",
   },
   {
      badge: "Popular",
      currency: "€",
      id: "p5",
      image: "https://images.unsplash.com/photo-1558326567-98ae2405596b",
      location: "Paris, France",
      price: 110,
      rating: 4.95,
      reviewCount: 203,
      title: "Learn to make the French macarons with a chef",
   },
   {
      badge: "5 spots left",
      currency: "€",
      id: "p6",
      image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0",
      location: "Paris, France",
      price: 65,
      rating: 4.92,
      reviewCount: 178,
      title: "No Diet Club - Best food tour in Le Marais",
   },
   {
      badge: "Popular",
      currency: "€",
      id: "p7",
      image: "https://images.unsplash.com/photo-1546636889-ba9fdd63583e",
      location: "Paris, France",
      price: 20,
      rating: 4.94,
      reviewCount: 112,
      title: "Soak up the nightlife of Paris",
   },
];

const ExperienceCard = React.memo(({ experience }: { experience: ExperienceItem }) => (
   <Card className="group relative flex h-[320px] w-full flex-col overflow-hidden rounded-xl border-0 shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="relative h-[200px] w-full overflow-hidden rounded-t-xl">
         <img
            alt={experience.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            src={experience.image}
            loading="lazy"
         />
         <Button
            className="absolute top-2 end-2 z-10 rounded-full bg-white/80 text-neutral-700 backdrop-blur-sm hover:bg-white/90 hover:text-black"
            size="icon"
            variant="ghost"
         >
            <Heart className="h-4 w-4 stroke-[2px]" />
            <span className="sr-only">Add to favorites</span>
         </Button>
         {experience.badge && (
            <Badge className="absolute top-2 start-2 rounded-md bg-white/90 px-1.5 py-0.5 font-medium text-black text-xs">
               {experience.badge}
            </Badge>
         )}
      </div>

      <div className="flex flex-1 flex-col justify-between">
         <CardContent className="p-2 pt-3 pb-0">
            <h3 className="font-medium text-sm tracking-tight">{experience.title}</h3>
            <p className="text-muted-foreground text-xs tracking-tight">{experience.location}</p>
            {experience.date && <p className="text-muted-foreground text-xs tracking-tight">{experience.date}</p>}
         </CardContent>

         <CardFooter className="mt-auto flex items-center gap-0.5 p-2 pt-0 text-xs">
            {experience.rating && (
               <span className="flex items-center gap-0.5">
                  <Star className="h-3 w-3 fill-current" />
                  {experience.rating}
               </span>
            )}
            {experience.reviewCount && (
               <span className="text-muted-foreground text-xs tracking-tight">
                  {experience.rating && "·"}
                  {experience.reviewCount > 0 ? ` (${experience.reviewCount})` : ""}
               </span>
            )}
            <span className="ms-auto text-xs tracking-tight">
               {experience.currency || "€"} {experience.price} / guest
            </span>
         </CardFooter>
      </div>
   </Card>
));

const ExperienceSection = React.memo(({ title, items }: ExperienceGridProps) => {
   const scrollContainer = React.useRef<HTMLDivElement>(null);

   const handleScrollLeft = () => {
      if (scrollContainer.current) {
         scrollContainer.current.scrollBy({
            behavior: "smooth",
            left: -320,
         });
      }
   };

   const handleScrollRight = () => {
      if (scrollContainer.current) {
         scrollContainer.current.scrollBy({ behavior: "smooth", left: 320 });
      }
   };

   return (
      <div className="w-full py-4">
         <div className="mx-auto max-w-[1760px] px-4">
            <div className="mb-2 flex items-center justify-between">
               <h2 className="font-medium text-lg tracking-tight md:text-xl">{title}</h2>
               <div className="flex items-center gap-1">
                  <Button
                     className="h-7 w-7 rounded-full border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
                     onClick={handleScrollLeft}
                     size="icon"
                     variant="outline"
                  >
                     <ChevronLeft className="h-4 w-4" />
                     <span className="sr-only">Scroll left</span>
                  </Button>
                  <Button
                     className="h-7 w-7 rounded-full border-neutral-200 hover:bg-neutral-100 dark:border-neutral-800 dark:hover:bg-neutral-900"
                     onClick={handleScrollRight}
                     size="icon"
                     variant="outline"
                  >
                     <ChevronRight className="h-4 w-4" />
                     <span className="sr-only">Scroll right</span>
                  </Button>
                  <Link
                     className="ms-1 hidden font-medium text-xs hover:underline md:block"
                     to="#"
                  >
                     Show all
                  </Link>
               </div>
            </div>

            <div
               className="scrollbar-hide -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-2"
               ref={scrollContainer}
               style={{
                  msOverflowStyle: "none",
                  scrollbarWidth: "none",
               }}
            >
               {items.map(item => (
                  <div
                     className="w-[240px] flex-none snap-start md:w-[260px]"
                     key={item.id}
                  >
                     <Link
                        className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                        to="#"
                     >
                        <ExperienceCard experience={item} />
                     </Link>
                  </div>
               ))}
            </div>
         </div>
      </div>
   );
});

export default function CarouselCards() {
   return (
      <div className="mt-4 w-full space-y-4">
         <ExperienceSection
            items={sampleExperiences}
            title="Airbnb Originals ›"
            viewAllHref="#"
         />
         <ExperienceSection
            items={popularExperiences}
            title="Popular experiences in Paris"
            viewAllHref="#"
         />
      </div>
   );
}
