"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Blog } from "@/types";

interface MagazineListProps {
  initialMagazines: Blog[];
}

export function MagazineList({ initialMagazines }: MagazineListProps) {
  return (
    <div className="space-y-8">
      {/* Magazine Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
        {initialMagazines.length > 0 ? (
          initialMagazines.map((mag) => (
            <Link href={`/blog/${mag.slug}`} key={mag.id} className="group flex flex-col gap-3">
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md shadow-md border border-border/50 group-hover:shadow-xl transition-all duration-300">
                <Image
                  src={mag.coverImage || mag.postImage || "https://images.unsplash.com/photo-1542435503-91dce9c4e9c8?q=80&w=600&auto=format&fit=crop"}
                  alt={mag.title}
                  fill
                  sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-300" />
              </div>
              <div>
                <h3 className="font-bold text-foreground leading-tight line-clamp-2 group-hover:text-primary transition-colors">
                  {mag.title}
                </h3>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
            <h3 className="text-xl font-semibold mb-2">No magazines found</h3>
            <p className="text-muted-foreground">Check back later for new editions.</p>
          </div>
        )}
      </div>
    </div>
  );
}
