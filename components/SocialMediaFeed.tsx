'use client'

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Card } from "@/components/ui/card";
import { Instagram } from "lucide-react";

export const SocialMediaFeed = () => {
  const { t } = useLanguage();
  const [instagramLink, setInstagramLink] = useState("https://instagram.com/njunior");

  useEffect(() => {
    async function loadInstagramLink() {
      try {
        const res = await fetch('/api/admin/settings/socials');
        const data = await res.json();
        const socials = Array.isArray(data?.socials) ? data.socials : [];
        const instagram = socials.find(
          (item: any) => item?.name?.toLowerCase() === 'instagram' && item?.link
        );

        if (instagram?.link) {
          setInstagramLink(instagram.link);
        }
      } catch {
        // Keep fallback when API is unavailable.
      }
    }

    loadInstagramLink();
  }, []);

  const posts = [
    { id: 1, image: "/assets/social-feed-1.jpg", likes: 124 },
    { id: 2, image: "/assets/social-feed-2.jpg", likes: 89 },
    { id: 3, image: "/assets/social-feed-3.jpg", likes: 156 },
    { id: 4, image: "/assets/social-feed-4.jpg", likes: 231 },
  ];

  return (
    <section className="py-20 px-4 bg-background">
      <div className="container mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            {t('social.title')} 📸
          </h2>
          <p className="text-lg text-muted-foreground mb-6">
            {t('social.subtitle')}
          </p>
          <a 
            href={instagramLink}
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-primary font-bold hover:underline text-xl"
          >
            <Instagram className="w-6 h-6" />
            {t('social.followUs')}
          </a>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
          {posts.map((post) => (
            <Card key={post.id} className="group relative overflow-hidden rounded-2xl cursor-pointer">
              <img 
                src={post.image} 
                alt="N'junior community post" 
                className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="text-white flex items-center gap-2 font-bold">
                  <Instagram className="w-6 h-6" />
                  <span>{post.likes}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};
