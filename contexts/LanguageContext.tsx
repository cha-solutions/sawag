'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'fr' | 'ar';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    'nav.home': 'Home',
    'nav.products': 'Products',
    'nav.about': 'About',
    
    // Hero
    'hero.title': "Build, Play, Learn with N'junior",
    'hero.subtitle': 'Eco-friendly clay brick toys that spark creativity and imagination',
    'hero.cta': 'Discover Our Products',
    
    // Products
    'products.title': 'Our Products',
    'products.viewDetails': 'View Details',
    'products.orderNow': 'Order Now',
    
    // Product Detail
    'detail.description': 'Description',
    'detail.features': 'Features',
    'detail.howToUse': 'How to Use',
    'detail.orderForm': 'Order Form',
    
    // Form
    'form.fullName': 'Full Name',
    'form.phone': 'Phone Number',
    'form.address': 'Address',
    'form.submit': 'Place Order',
    'form.success': 'Order submitted successfully!',
    'form.required': 'This field is required',
    
    // Cart
    'cart.title': 'Shopping Cart',
    'cart.empty': 'Your cart is empty',
    'cart.total': 'Total',
    'cart.checkout': 'Complete your order',
    'cart.addToCart': 'Add to Cart',
    
    // How It Works
    'howItWorks.title': 'How It Works',
    'howItWorks.step1': 'Build',
    'howItWorks.step1desc': 'Use clay bricks to create amazing structures',
    'howItWorks.step2': 'Stick',
    'howItWorks.step2desc': 'Apply edible clay adhesive between bricks',
    'howItWorks.step3': 'Dry',
    'howItWorks.step3desc': 'Let your creation dry completely',
    'howItWorks.step4': 'Reuse',
    'howItWorks.step4desc': 'Soak in water to separate and rebuild',
    
    // Additional Sections
    'familyPlay.title': 'Build Together, Grow Together',
    'familyPlay.subtitle': 'Create precious moments with your children while developing their creativity and motor skills',
    'familyPlay.cta': 'Start Building Memories',
    'education.title': 'Educational Fun for Young Minds',
    'education.subtitle': 'Learning through play has never been this engaging and eco-friendly',
    'education.cta': 'Discover the Benefits',
    
    // Featured Products
    'featured.title': 'Featured Products',
    'featured.subtitle': 'Discover our most popular clay brick building sets',
    
    // Testimonials
    'testimonials.title': 'What Parents Say',
    'testimonials.subtitle': 'Real families sharing their N\'junior experience',
    
    // FAQ
    'faq.title': 'Frequently Asked Questions',
    'faq.subtitle': 'Find answers to common questions about N\'junior',
    'faq.q1': 'Is the clay adhesive really edible and safe?',
    'faq.a1': 'Yes! Our clay adhesive is made from 100% food-grade ingredients and is completely safe if accidentally ingested. However, it\'s designed for construction, not consumption.',
    'faq.q2': 'How many times can I reuse the bricks?',
    'faq.a2': 'Our clay bricks can be reused indefinitely! Simply soak your structure in water for 30 minutes, separate the bricks, let them dry, and they\'re ready to build again.',
    'faq.q3': 'What age is appropriate for N\'junior?',
    'faq.a3': 'N\'junior is designed for children ages 3 and up. Younger children should be supervised by adults during play.',
    'faq.q4': 'How long does it take for structures to dry?',
    'faq.a4': 'Small structures dry in 24 hours, while larger creations may take 48 hours. The drying time depends on size and humidity.',
    'faq.q5': 'Can I mix different sets together?',
    'faq.a5': 'Absolutely! All N\'junior sets are compatible. Mix and match to create even bigger and more creative structures.',
    'faq.q6': 'What if my child accidentally eats the clay adhesive?',
    'faq.a6': 'Don\'t worry! Our adhesive is made from food-grade, non-toxic ingredients. If consumed in small amounts, it\'s harmless. However, if a large amount is consumed, please consult a doctor.',
    'faq.q7': 'How do I store the bricks and adhesive?',
    'faq.a7': 'Store bricks in a dry place at room temperature. Keep the adhesive sealed in its container when not in use to prevent it from drying out.',
    'faq.q8': 'Do you ship outside of Algeria?',
    'faq.a8': 'Currently, we only ship within Algeria. We\'re working on expanding our shipping options in the future.',
    'faq.stillHaveQuestions': 'Still have questions?',
    'faq.contactUs': 'We\'re here to help! Contact us or browse our products.',
    'faq.shopNow': 'Shop Now',
    
    // Social Media
    'social.title': 'Join Our Community',
    'social.subtitle': 'See what families are building with N\'junior',
    'social.followUs': 'Follow us @njunior',
    
    // Footer
    'footer.tagline': 'Eco-friendly clay brick toys for creative minds',
    'footer.quickLinks': 'Quick Links',
    'footer.products': 'Our Products',
    'footer.contact': 'Contact Us',
    'footer.starterSet': 'Starter Set',
    'footer.deluxeSet': 'Deluxe Set',
    'footer.masterSet': 'Master Set',
    'footer.rights': 'All rights reserved.',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    'footer.ourPromise': 'Our Promise',
    'footer.safeMaterials': '100% Safe Materials',
    'footer.ecoFriendly': 'Eco-friendly & Reusable',
    'footer.educational': 'Sparks Creativity',
    
    // Header
    'header.freeShipping': 'Free Shipping over 10,000 DZD',
    'header.rating': 'Rated 4.9/5 by Parents',
    'header.searchPlaceholder': 'Search for toys...',
    
    // Home
    'home.ecoRank': '#1 Eco-Friendly Toy in Algeria',
    'home.heroMain': 'Play. Learn. Create!',
    'home.watchVideo': 'Watch Video',
    'home.watchCta': 'See N\'junior in Action',
    'home.watchDesc': 'Watch how easy it is to build, play, and reuse.',
    'home.hotTag': 'Hot',
    'home.familyLabel': 'Family Bonding Time',
    'home.familyTitle': 'Create Memories That Last Forever',
    'home.benefitsTitle': 'Why Parents Love N\'Junior',
    'home.natural': '100% Natural',
    'home.naturalDesc': 'Made from natural clay and food-grade materials. Safe for kids, safe for Earth!',
    'home.popularPop': 'Most Popular',
    'home.reusable': 'Reusable Forever',
    'home.reusableDesc': 'Never throw away! Dissolve in water and rebuild again and again.',
    'home.eduTitle': 'Educational Fun',
    'home.eduDesc': 'Develops creativity, motor skills, and spatial awareness through play.',
    'home.testimonialsTitle': 'Happy Little Builders',
    'home.ctaTitle': 'Ready to Start Building?',
    'home.ctaDesc': 'Join thousands of happy families creating amazing clay brick adventures!',
    'home.ctaButton': 'Get Started Today',
    'home.featuredHot': 'Hot',

    // Offers
    'offers.bogo': 'Buy {buy} Get {get} Free!',
    'offers.percentOff': '{val}% Off',
    'offers.minTotal': 'on orders over {min} DZD',
    'offers.fixedOff': '{val} DZD Off',
    'offers.tiered': 'Up to {val}% Off - Buy More, Save More!',
    'offers.special': 'Special Offer',

    // Video Section
    'video.title': 'See N\'junior in Action',
    'video.subtitle': 'Watch how easy and fun it is to build with clay bricks',

    // Footer Newsletter
    'footer.newsletterTitle': 'Join the Fun! 🚀',
    'footer.newsletterDesc': 'Subscribe for special offers, new toy alerts, and parenting tips.',
    'footer.emailPlaceholder': 'Enter your email',
    'footer.subscribe': 'Subscribe',
    'footer.location': 'Alger, Algeria',

    // Admin
    'admin.portal': 'Admin Portal',
    'admin.dashboard': 'Dashboard',
    'admin.orders': 'Orders',
    'admin.products': 'Products',
    'admin.viewStore': 'View Store',
    'admin.logout': 'Logout',
    'admin.socials': 'Socials',
    'admin.orders_pipeline': 'Orders Pipeline',
    'admin.manage_submissions': 'Manage and track your customer submissions',
    'admin.export_csv': 'Export CSV',
    'admin.total': 'Total',
    'admin.basicDetails': 'Basic Details',
    'admin.name': 'Name',
    'admin.description': 'Description',
    'admin.basePrice': 'Base Price',
    'admin.stockQuantity': 'Stock Quantity',
    'admin.variants': 'Variants',
    'admin.optional': '(Optional)',
    'admin.addVariant': 'Add Variant',
    'admin.noVariants': 'No variants added. This product will be sold as a single item.',
    'admin.extraCost': 'Extra Cost',
    'admin.stock': 'Stock',
    'admin.productImages': 'Product Images',
    'admin.upload': 'Upload',
    'admin.saveProduct': 'Save Product',
    'admin.saving': 'Saving...',
    'admin.imageRecommended': 'Recommended: 800x800px or larger. Square format works best.',
    'admin.placeholderName': 'Size/Color',
    'admin.allProducts': 'All Products',
    'admin.newProduct': 'New Product',
    'admin.product': 'Product',
    'admin.price': 'Price',
    'admin.edit': 'Edit',
    'admin.left': 'Left',
    'admin.inStock': 'In Stock',
    'admin.noProductsFound': 'No products found. Click "New Product" to get started!',
    'admin.productDetails': 'Product Details',
    'admin.viewingProductInfo': 'Viewing detailed information about this item',

    // About
    'about.heroSubtitle': 'Because every child deserves a creative, safe, and sustainable childhood.',
    'about.ourStoryTitle': 'Our Story',
    'about.ourStoryP1': "N'junior was born from a simple observation: children love to build, but most toys today are made of disposable plastics that limit creativity and harm the environment.",
    'about.ourStoryP2': "We wanted to bring back the magic of building with real, natural materials. By using clay—one of the Earth's oldest building blocks—we've created a toy that is not only fun but also educational and reusable forever.",
    'about.foundedIn': 'Founded in Algeria',
    'about.coreValues': 'Our Core Values',
    'about.ecoDesc': 'Our bricks are made of natural clay, and our glue is edible. Zero waste, infinite fun.',
    'about.safeDesc': 'Safety is our priority. Non-toxic, food-grade materials that parents can trust.',
    'about.eduDesc': 'Developing spatial skills, patience, and creativity through hands-on play.',
    'about.safetyTitle': 'Safety Certified',
    'about.safetyDesc': 'All N\'junior products undergo rigorous testing to ensure they meet the highest safety standards. Our "magic glue" is 100% natural and safe if accidentally ingested.',

    // Contact
    'contact.title': 'Get in Touch',
    'contact.subtitle': 'Have questions about our products or your order? We\'re here to help you build amazing things!',
    'contact.callUs': 'Call Us',
    'contact.emailUs': 'Email Us',
    'contact.ourStudio': 'Our Studio',
    'contact.visitByAppointment': 'Visits by appointment only',
    'contact.emailResponseTime': "We'll respond within 24 hours",
    'contact.firstName': 'First Name',
    'contact.lastName': 'Last Name',
    'contact.message': 'Message',
    'contact.placeholderFirstName': 'John',
    'contact.placeholderLastName': 'Doe',
    'contact.placeholderEmail': 'john@example.com',
    'contact.placeholderMessage': 'How can we help you?',
    'contact.sendMessage': 'Send Message',
    'contact.success': 'Message sent successfully!',

    // Privacy
    'privacy.title': 'Privacy Policy',
    'privacy.lastUpdated': 'Last Updated',
    'privacy.collectTitle': '1. Information We Collect',
    'privacy.collectDesc': 'We collect information you provide directly to us when you make a purchase, including your name, phone number, and delivery address. This information is required to process and deliver your orders through the Algerian territory.',
    'privacy.useTitle': '2. How We Use Your Information',
    'privacy.useList1': 'Process and fulfill your orders',
    'privacy.useList2': 'Communicate with you about your order status',
    'privacy.useList3': 'Improve our products and services',
    'privacy.useList4': 'Send you marketing communications (only if you opt-in)',
    'privacy.securityTitle': '3. Data Security',
    'privacy.securityDesc': 'Your data is stored securely using Supabase infrastructure. We implement standard security measures to protect your personal information from unauthorized access or disclosure.',
    'privacy.sharingTitle': '4. Sharing with Third Parties',
    'privacy.sharingDesc': 'We only share your information with trusted logistics partners in Algeria to facilitate delivery. We do not sell your personal data to third parties.',
    'privacy.contactTitle': '5. Contact Us',
    'privacy.contactDesc': 'If you have any questions about this Privacy Policy, please contact us at hello@njunior.dz.',

    // Terms
    'terms.title': 'Terms of Service',
    'terms.acceptanceTitle': '1. Acceptance of Terms',
    'terms.acceptanceDesc': 'By accessing and using N\'junior\'s website, you agree to comply with and be bound by these Terms of Service. If you do not agree, please do not use our services.',
    'terms.productTitle': '2. Product Information',
    'terms.productDesc': 'Our products are made of natural clay. While we strive for accuracy, slight variations in color and texture are normal features of natural materials. All N\'junior sets are intended for children aged 3+.',
    'terms.orderTitle': '3. Orders and Payment',
    'terms.orderDesc': 'Currently, we offer Cash on Delivery (COD) for all orders within Algeria. By placing an order, you commit to accepting the delivery and paying the agreed amount upon receipt.',
    'terms.shippingTitle': '4. Shipping and Delivery',
    'terms.shippingDesc': 'Delivery times vary by wilaya (state). We aim to deliver within 2-5 business days. N\'junior is not responsible for delays caused by logistics partners.',
    'terms.usageTitle': '5. Reusability and Usage',
    'terms.usageDesc': 'N\'junior bricks are designed to be reused by soaking in water. Misuse of the product (e.g., using unauthorized adhesives) may damage the bricks and is not covered by our return policy.',
    'terms.changesTitle': '6. Changes to Terms',
    'terms.changesDesc': 'We reserve the right to modify these terms at any time. Your continued use of the site following changes constitutes acceptance of the new terms.',
  },
  fr: {
    // Navigation
    'nav.home': 'Accueil',
    'nav.products': 'Produits',
    'nav.about': 'À propos',
    
    // Hero
    'hero.title': "Construire, Jouer, Apprendre avec N'junior",
    'hero.subtitle': 'Jouets en briques d\'argile écologiques qui éveillent la créativité et l\'imagination',
    'hero.cta': 'Découvrir nos produits',
    
    // Products
    'products.title': 'Nos Produits',
    'products.viewDetails': 'Voir détails',
    'products.orderNow': 'Commander',
    
    // Product Detail
    'detail.description': 'Description',
    'detail.features': 'Caractéristiques',
    'detail.howToUse': 'Mode d\'emploi',
    'detail.orderForm': 'Formulaire de commande',
    
    // Form
    'form.fullName': 'Nom complet',
    'form.phone': 'Téléphone',
    'form.address': 'Adresse',
    'form.submit': 'Passer commande',
    'form.success': 'Commande envoyée avec succès!',
    'form.required': 'Ce champ est requis',
    
    // Cart
    'cart.title': 'Panier',
    'cart.empty': 'Votre panier est vide',
    'cart.total': 'Total',
    'cart.checkout': 'Finalisez votre commande',
    'cart.addToCart': 'Ajouter au panier',
    
    // How It Works
    'howItWorks.title': 'Comment ça marche',
    'howItWorks.step1': 'Construire',
    'howItWorks.step1desc': 'Utilisez des briques d\'argile pour créer des structures',
    'howItWorks.step2': 'Coller',
    'howItWorks.step2desc': 'Appliquez de l\'argile alimentaire entre les briques',
    'howItWorks.step3': 'Sécher',
    'howItWorks.step3desc': 'Laissez sécher complètement votre création',
    'howItWorks.step4': 'Réutiliser',
    'howItWorks.step4desc': 'Trempez dans l\'eau pour séparer et reconstruire',
    
    // Additional Sections
    'familyPlay.title': 'Construire ensemble, grandir ensemble',
    'familyPlay.subtitle': 'Créez des moments précieux avec vos enfants tout en développant leur créativité et leur motricité',
    'familyPlay.cta': 'Commencer à créer des souvenirs',
    'education.title': 'Amusement éducatif pour les jeunes esprits',
    'education.subtitle': 'L\'apprentissage par le jeu n\'a jamais été aussi engageant et écologique',
    'education.cta': 'Découvrir les avantages',
    
    // Featured Products
    'featured.title': 'Produits en vedette',
    'featured.subtitle': 'Découvrez nos ensembles de construction les plus populaires',
    
    // Testimonials
    'testimonials.title': 'Ce que disent les parents',
    'testimonials.subtitle': 'De vraies familles partagent leur expérience N\'junior',
    
    // FAQ
    'faq.title': 'Questions fréquemment posées',
    'faq.subtitle': 'Trouvez des réponses aux questions courantes sur N\'junior',
    'faq.q1': 'La colle d\'argile est-elle vraiment comestible et sûre?',
    'faq.a1': 'Oui! Notre colle d\'argile est fabriquée à partir d\'ingrédients 100% alimentaires et est totalement sûre en cas d\'ingestion accidentelle. Cependant, elle est conçue pour la construction, pas pour la consommation.',
    'faq.q2': 'Combien de fois puis-je réutiliser les briques?',
    'faq.a2': 'Nos briques d\'argile peuvent être réutilisées indéfiniment! Il suffit de tremper votre structure dans l\'eau pendant 30 minutes, de séparer les briques, de les laisser sécher, et elles sont prêtes à être reconstruites.',
    'faq.q3': 'Quel âge est approprié pour N\'junior?',
    'faq.a3': 'N\'junior est conçu pour les enfants de 3 ans et plus. Les jeunes enfants doivent être supervisés par des adultes pendant le jeu.',
    'faq.q4': 'Combien de temps faut-il pour que les structures sèchent?',
    'faq.a4': 'Les petites structures sèchent en 24 heures, tandis que les créations plus grandes peuvent prendre 48 heures. Le temps de séchage dépend de la taille et de l\'humidité.',
    'faq.q5': 'Puis-je mélanger différents ensembles ensemble?',
    'faq.a5': 'Absolument! Tous les ensembles N\'junior sont compatibles. Mélangez et associez pour créer des structures encore plus grandes et plus créatives.',
    'faq.q6': 'Que se passe-t-il si mon enfant mange accidentellement la colle d\'argile?',
    'faq.a6': 'Ne vous inquiétez pas! Notre adhésif est fabriqué à partir d\'ingrédients non toxiques de qualité alimentaire. S\'il est consommé en petites quantités, il est inoffensif. Cependant, si une grande quantité est consommée, veuillez consulter un médecin.',
    'faq.q7': 'Comment dois-je stocker les briques et l\'adhésif?',
    'faq.a7': 'Conservez les briques dans un endroit sec à température ambiante. Gardez l\'adhésif scellé dans son contenant lorsqu\'il n\'est pas utilisé pour l\'empêcher de sécher.',
    'faq.q8': 'Livrez-vous en dehors de l\'Algérie?',
    'faq.a8': 'Actuellement, nous livrons uniquement en Algérie. Nous travaillons à élargir nos options d\'expédition à l\'avenir.',
    'faq.stillHaveQuestions': 'Vous avez encore des questions?',
    'faq.contactUs': 'Nous sommes là pour vous aider! Contactez-nous ou parcourez nos produits.',
    'faq.shopNow': 'Achetez maintenant',
    
    // Social Media
    'social.title': 'Rejoignez notre communauté',
    'social.subtitle': 'Découvrez ce que les familles construisent avec N\'junior',
    'social.followUs': 'Suivez-nous @njunior',
    
    // Footer
    'footer.tagline': 'Jouets en briques d\'argile écologiques pour esprits créatifs',
    'footer.quickLinks': 'Liens rapides',
    'footer.products': 'Nos produits',
    'footer.contact': 'Contactez-nous',
    'footer.starterSet': 'Kit débutant',
    'footer.deluxeSet': 'Kit de luxe',
    'footer.masterSet': 'Kit maître',
    'footer.rights': 'Tous droits réservés.',
    'footer.privacy': 'Politique de confidentialité',
    'footer.terms': 'Conditions d\'utilisation',
    'footer.ourPromise': 'Notre Promesse',
    'footer.safeMaterials': 'Matériaux 100% sûrs',
    'footer.ecoFriendly': 'Écologique et réutilisable',
    'footer.educational': 'Éveille la créativité',
    
    // Header
    'header.freeShipping': 'Livraison gratuite dès 10 000 DZD',
    'header.rating': 'Noté 4.9/5 par les parents',
    'header.searchPlaceholder': 'Rechercher des jouets...',

    // Home
    'home.ecoRank': '#1 Jouet écologique en Algérie',
    'home.heroMain': 'Jouer. Apprendre. Créer !',
    'home.watchVideo': 'Voir la vidéo',
    'home.watchCta': 'Voir N\'junior en action',
    'home.watchDesc': 'Regardez comme il est facile de construire, jouer et réutiliser.',
    'home.hotTag': 'Nouveau',
    'home.familyLabel': 'Moments en famille',
    'home.familyTitle': 'Créez des souvenirs inoubliables',
    'home.benefitsTitle': 'Pourquoi les parents adorent N\'Junior',
    'home.natural': '100% Naturel',
    'home.naturalDesc': 'Fabriqué à partir d\'argile naturelle et de matériaux de qualité alimentaire.',
    'home.popularPop': 'Le plus populaire',
    'home.reusable': 'Réutilisable à l\'infini',
    'home.reusableDesc': 'Ne jetez jamais ! Dissolvez dans l\'eau et reconstruisez encore et encore.',
    'home.eduTitle': 'Amusement éducatif',
    'home.eduDesc': 'Développe la créativité, la motricité et la conscience spatiale.',
    'home.testimonialsTitle': 'Petits bâtisseurs heureux',
    'home.ctaTitle': 'Prêt à commencer à construire ?',
    'home.ctaDesc': 'Rejoignez des milliers de familles heureuses !',
    'home.ctaButton': 'Commencez aujourd\'hui',
    'home.featuredHot': 'Populaire',

    // Offers
    'offers.bogo': 'Achetez {buy} Obtenez {get} Gratuit !',
    'offers.percentOff': '{val}% de réduction',
    'offers.minTotal': 'sur les commandes de plus de {min} DZD',
    'offers.fixedOff': '{val} DZD de réduction',
    'offers.tiered': 'Jusqu\'à {val}% de réduction !',
    'offers.special': 'Offre spéciale',
    
    // Video Section
    'video.title': 'Voir N\'junior en action',
    'video.subtitle': 'Regardez comme il est facile et amusant de construire avec des briques d\'argile',

    // Footer Newsletter
    'footer.newsletterTitle': 'Rejoignez l\'aventure ! 🚀',
    'footer.newsletterDesc': 'Abonnez-vous pour des offres spéciales et des conseils aux parents.',
    'footer.emailPlaceholder': 'Entrez votre email',
    'footer.subscribe': "S'abonner",
    'footer.location': 'Alger, Algérie',

    // Admin
    'admin.portal': 'Portail Admin',
    'admin.dashboard': 'Tableau de bord',
    'admin.orders': 'Commandes',
    'admin.products': 'Produits',
    'admin.viewStore': 'Voir la boutique',
    'admin.logout': 'Déconnexion',
    'admin.socials': 'Social',
    'admin.orders_pipeline': 'Pipeline des commandes',
    'admin.manage_submissions': 'Gérez et suivez les soumissions de vos clients',
    'admin.export_csv': 'Exporter CSV',
    'admin.total': 'Total',
    'admin.basicDetails': 'Détails de base',
    'admin.name': 'Nom',
    'admin.description': 'Description',
    'admin.basePrice': 'Prix de base',
    'admin.stockQuantity': 'Quantité en stock',
    'admin.variants': 'Variantes',
    'admin.optional': '(Optionnel)',
    'admin.addVariant': 'Ajouter une variante',
    'admin.noVariants': 'Aucune variante ajoutée. Ce produit sera vendu comme un article unique.',
    'admin.extraCost': 'Coût supplémentaire',
    'admin.stock': 'Stock',
    'admin.productImages': 'Images du produit',
    'admin.upload': 'Télécharger',
    'admin.saveProduct': 'Enregistrer le produit',
    'admin.saving': 'Enregistrement...',
    'admin.imageRecommended': 'Recommandé : 800x800px ou plus. Le format carré fonctionne le mieux.',
    'admin.placeholderName': 'Taille/Couleur',
    'admin.allProducts': 'Tous les produits',
    'admin.newProduct': 'Nouveau produit',
    'admin.product': 'Produit',
    'admin.price': 'Prix',
    'admin.edit': 'Modifier',
    'admin.left': 'Restant',
    'admin.inStock': 'En stock',
    'admin.noProductsFound': 'Aucun produit trouvé. Cliquez sur "Nouveau produit" pour commencer !',
    'admin.productDetails': 'Détails du Produit',
    'admin.viewingProductInfo': 'Affichage des informations détaillées de cet article',

    // About
    'about.heroSubtitle': 'Parce que chaque enfant mérite une enfance créative, sûre et durable.',
    'about.ourStoryTitle': 'Notre Histoire',
    'about.ourStoryP1': "N'junior est né d'une simple observation : les enfants adorent construire, mais la plupart des jouets d'aujourd'hui sont faits de plastiques jetables qui limitent la créativité et nuisent à l'environnement.",
    'about.ourStoryP2': "Nous voulions ramener la magie de la construction avec de vrais matériaux naturels. En utilisant l'argile - l'un des plus anciens blocs de construction de la Terre - nous avons créé un jouet qui est non seulement amusant mais aussi éducatif et réutilisable à l'infini.",
    'about.foundedIn': 'Fondé en Algérie',
    'about.coreValues': 'Nos Valeurs Fondamentales',
    'about.ecoDesc': 'Nos briques sont en argile naturelle et notre colle est comestible. Zéro déchet, plaisir infini.',
    'about.safeDesc': 'La sécurité est notre priorité. Des matériaux non toxiques et de qualité alimentaire auxquels les parents peuvent faire confiance.',
    'about.eduDesc': 'Développer les compétences spatiales, la patience et la créativité grâce au jeu manuel.',
    'about.safetyTitle': 'Certifié Sécurité',
    'about.safetyDesc': "Tous les produits N'junior subissent des tests rigoureux pour garantir qu'ils répondent aux normes de sécurité les plus élevées. Notre « colle magique » est 100 % naturelle et sans danger en cas d'ingestion accidentelle.",

    // Contact
    'contact.title': 'Contactez-nous',
    'contact.subtitle': 'Vous avez des questions sur nos produits ou votre commande ? Nous sommes là pour vous aider à construire des choses incroyables !',
    'contact.callUs': 'Appelez-nous',
    'contact.emailUs': 'Email',
    'contact.ourStudio': 'Notre Studio',
    'contact.visitByAppointment': 'Visites sur rendez-vous uniquement',
    'contact.emailResponseTime': 'Nous répondons sous 24 heures',
    'contact.firstName': 'Prénom',
    'contact.lastName': 'Nom',
    'contact.message': 'Message',
    'contact.placeholderFirstName': 'Jean',
    'contact.placeholderLastName': 'Dupont',
    'contact.placeholderEmail': 'jean@example.com',
    'contact.placeholderMessage': 'Comment pouvons-nous vous aider ?',
    'contact.sendMessage': 'Envoyer le message',
    'contact.success': 'Message envoyé avec succès !',

    // Privacy
    'privacy.title': 'Politique de Confidentialité',
    'privacy.lastUpdated': 'Dernière mise à jour',
    'privacy.collectTitle': '1. Informations que nous collectons',
    'privacy.collectDesc': "Nous collectons les informations que vous nous fournissez directement lors d'un achat, notamment votre nom, votre numéro de téléphone et votre adresse de livraison. Ces informations sont nécessaires pour traiter et livrer vos commandes sur le territoire algérien.",
    'privacy.useTitle': '2. Comment nous utilisons vos informations',
    'privacy.useList1': 'Traiter et exécuter vos commandes',
    'privacy.useList2': 'Communiquer avec vous au sujet de l\'état de votre commande',
    'privacy.useList3': 'Améliorer nos produits et services',
    'privacy.useList4': 'Vous envoyer des communications marketing (uniquement si vous l\'acceptez)',
    'privacy.securityTitle': '3. Sécurité des données',
    'privacy.securityDesc': "Vos données sont stockées en toute sécurité à l'aide de l'infrastructure Supabase. Nous mettons en œuvre des mesures de sécurité standard pour protéger vos informations personnelles contre tout accès ou divulgation non autorisé.",
    'privacy.sharingTitle': '4. Partage avec des tiers',
    'privacy.sharingDesc': "Nous ne partageons vos informations qu'avec des partenaires logistiques de confiance en Algérie pour faciliter la livraison. Nous ne vendons pas vos données personnelles à des tiers.",
    'privacy.contactTitle': '5. Contactez-nous',
    'privacy.contactDesc': "Si vous avez des questions sur cette politique de confidentialité, veuillez nous contacter à hello@njunior.dz.",

    // Terms
    'terms.title': "Conditions d'utilisation",
    'terms.acceptanceTitle': "1. Acceptation des conditions",
    'terms.acceptanceDesc': "En accédant au site N'junior, vous acceptez de vous conformer à ces conditions d'utilisation. Si vous n'êtes pas d'accord, veuillez ne pas utiliser nos services.",
    'terms.productTitle': '2. Informations sur les produits',
    'terms.productDesc': "Nos produits sont fabriqués en argile naturelle. Bien que nous nous efforcions d'être précis, de légères variations de couleur et de texture sont normales pour les matériaux naturels. Tous les ensembles N'junior sont destinés aux enfants de 3 ans et plus.",
    'terms.orderTitle': '3. Commandes et paiement',
    'terms.orderDesc': "Actuellement, nous proposons le paiement à la livraison (COD) pour toutes les commandes en Algérie. En passant commande, vous vous engagez à accepter la livraison et à payer le montant convenu dès réception.",
    'terms.shippingTitle': '4. Expédition et livraison',
    'terms.shippingDesc': "Les délais de livraison varient selon la wilaya. Nous visons à livrer sous 2 à 5 jours ouvrables. N'junior n'est pas responsable des retards causés par les partenaires logistiques.",
    'terms.usageTitle': '5. Réutilisation et utilisation',
    'terms.usageDesc': "Les briques N'junior sont conçues pour être réutilisées en les trempant dans l'eau. Une mauvaise utilisation du produit (ex: utilisation de colles non autorisées) peut endommager les briques et n'est pas couverte par notre politique de retour.",
    'terms.changesTitle': '6. Modifications des conditions',
    'terms.changesDesc': "Nous nous réservons le droit de modifier ces conditions à tout moment. Votre utilisation continue du site après modifications constitue votre acceptation des nouvelles conditions.",
  },
  ar: {
    // Navigation
    'nav.home': 'الرئيسية',
    'nav.products': 'المنتجات',
    'nav.about': 'حولنا',
    
    // Hero
    'hero.title': 'ابنِ، العب، تعلم مع N\'junior',
    'hero.subtitle': 'ألعاب طوب طيني صديقة للبيئة تشعل الإبداع والخيال',
    'hero.cta': 'اكتشف منتجاتنا',
    
    // Products
    'products.title': 'منتجاتنا',
    'products.viewDetails': 'عرض التفاصيل',
    'products.orderNow': 'اطلب الآن',
    
    // Product Detail
    'detail.description': 'الوصف',
    'detail.features': 'المميزات',
    'detail.howToUse': 'طريقة الاستخدام',
    'detail.orderForm': 'نموذج الطلب',
    
    // Form
    'form.fullName': 'الاسم الكامل',
    'form.phone': 'رقم الهاتف',
    'form.address': 'العنوان',
    'form.submit': 'تأكيد الطلب',
    'form.success': 'تم إرسال الطلب بنجاح!',
    'form.required': 'هذا الحقل مطلوب',
    
    // Cart
    'cart.title': 'سلة التسوق',
    'cart.empty': 'سلة التسوق فارغة',
    'cart.total': 'المجموع',
    'cart.checkout': 'أكمل طلبك',
    'cart.addToCart': 'أضف إلى السلة',
    
    // How It Works
    'howItWorks.title': 'كيف يعمل',
    'howItWorks.step1': 'ابنِ',
    'howItWorks.step1desc': 'استخدم طوب الطين لإنشاء هياكل مذهلة',
    'howItWorks.step2': 'الصق',
    'howItWorks.step2desc': 'ضع طين الغذاء بين الطوب',
    'howItWorks.step3': 'جفف',
    'howItWorks.step3desc': 'اترك إبداعك يجف تماماً',
    'howItWorks.step4': 'أعد الاستخدام',
    'howItWorks.step4desc': 'انقع في الماء للفصل وإعادة البناء',
    
    // Additional Sections
    'familyPlay.title': 'ابنوا معاً، انموا معاً',
    'familyPlay.subtitle': 'اصنعوا لحظات ثمينة مع أطفالكم أثناء تطوير إبداعهم ومهاراتهم الحركية',
    'familyPlay.cta': 'ابدأ في صنع الذكريات',
    'education.title': 'متعة تعليمية للعقول الصغيرة',
    'education.subtitle': 'التعلم من خلال اللعب لم يكن أبداً بهذه الجاذبية والصداقة للبيئة',
    'education.cta': 'اكتشف الفوائد',
    
    // Featured Products
    'featured.title': 'المنتجات المميزة',
    'featured.subtitle': 'اكتشف مجموعات البناء الأكثر شعبية',
    
    // Testimonials
    'testimonials.title': 'ماذا يقول الآباء',
    'testimonials.subtitle': 'عائلات حقيقية تشارك تجربتها مع N\'junior',
    
    // FAQ
    'faq.title': 'الأسئلة الشائعة',
    'faq.subtitle': 'ابحث عن إجابات للأسئلة الشائعة حول N\'junior',
    'faq.q1': 'هل الغراء الطيني صالح للأكل وآمن حقاً؟',
    'faq.a1': 'نعم! غراءنا الطيني مصنوع من مكونات غذائية 100% وآمن تماماً في حالة البلع العرضي. ومع ذلك، فهو مصمم للبناء وليس للاستهلاك.',
    'faq.q2': 'كم مرة يمكنني إعادة استخدام الطوب؟',
    'faq.a2': 'يمكن إعادة استخدام طوبنا الطيني إلى أجل غير مسمى! ببساطة انقع هيكلك في الماء لمدة 30 دقيقة، افصل الطوب، اتركه يجف، وسيكون جاهزاً للبناء مرة أخرى.',
    'faq.q3': 'ما هو العمر المناسب لـ N\'junior؟',
    'faq.a3': 'تم تصميم N\'junior للأطفال من عمر 3 سنوات فما فوق. يجب أن يكون الأطفال الأصغر سناً تحت إشراف الكبار أثناء اللعب.',
    'faq.q4': 'كم من الوقت يستغرق جفاف الهياكل؟',
    'faq.a4': 'تجف الهياكل الصغيرة في 24 ساعة، بينما قد تستغرق الإبداعات الأكبر 48 ساعة. يعتمد وقت الجفاف على الحجم والرطوبة.',
    'faq.q5': 'هل يمكنني خلط مجموعات مختلفة معاً؟',
    'faq.a5': 'بالتأكيد! جميع مجموعات N\'junior متوافقة. امزج وطابق لإنشاء هياكل أكبر وأكثر إبداعاً.',
    'faq.q6': 'ماذا لو أكل طفلي الغراء الطيني عن طريق الخطأ؟',
    'faq.a6': 'لا تقلق! مادتنا اللاصقة مصنوعة من مكونات غير سامة وصالحة للأكل. إذا تم استهلاكها بكميات صغيرة، فهي غير ضارة. ومع ذلك، إذا تم استهلاك كمية كبيرة، يرجى استشارة الطبيب.',
    'faq.q7': 'كيف أخزن الطوب والغراء؟',
    'faq.a7': 'احفظ الطوب في مكان جاف في درجة حرارة الغرفة. احتفظ بالغراء مغلقاً في وعائه عندما لا يكون قيد الاستخدام لمنعه من الجفاف.',
    'faq.q8': 'هل تشحنون خارج الجزائر؟',
    'faq.a8': 'حالياً، نشحن فقط داخل الجزائر. نحن نعمل على توسيع خيارات الشحن الخاصة منا في المستقبل.',
    'faq.stillHaveQuestions': 'هل لا تزال لديك أسئلة؟',
    'faq.contactUs': 'نحن هنا للمساعدة! اتصل بنا أو تصفح منتجاتنا.',
    'faq.shopNow': 'تسوق الآن',
    
    // Social Media
    'social.title': 'انضم إلى مجتمعنا',
    'social.subtitle': 'شاهد ما تبنيه العائلات مع N\'junior',
    'social.followUs': 'تابعنا @njunior',
    
    // Footer
    'footer.tagline': 'ألعاب طوب طيني صديقة للبيئة للعقول المبدعة',
    'footer.quickLinks': 'روابط سريعة',
    'footer.products': 'منتجاتنا',
    'footer.contact': 'اتصل بنا',
    'footer.starterSet': 'طقم المبتدئين',
    'footer.deluxeSet': 'طقم فاخر',
    'footer.masterSet': 'طقم ماهر',
    'footer.rights': 'جميع الحقوق محفوظة.',
    'footer.privacy': 'سياسة الخصوصية',
    'footer.terms': 'شروط الخدمة',
    'footer.ourPromise': 'وعدنا',
    'footer.safeMaterials': 'مواد آمنة 100%',
    'footer.ecoFriendly': 'صديق للبيئة وقابل لإعادة الاستخدام',
    'footer.educational': 'ينمي الإبداع',
    
    // Header
    'header.freeShipping': 'شحن مجاني للطلبات أكثر من 10,000 دج',
    'header.rating': 'تقييم 4.9/5 من قبل الأولياء',
    'header.searchPlaceholder': 'ابحث عن ألعاب...',

    // Home
    'home.ecoRank': 'اللعبة الصديقة للبيئة رقم 1 في الجزائر',
    'home.heroMain': 'العب. تعلم. ابدع!',
    'home.watchVideo': 'شاهد الفيديو',
    'home.watchCta': 'شاهد N\'junior في العمل',
    'home.watchDesc': 'شاهد كم هو سهل وممتع البناء بطوب الطين وإعادة استخدامه.',
    'home.hotTag': 'رائج',
    'home.familyLabel': 'وقت الترابط العائلي',
    'home.familyTitle': 'اصنع ذكريات تدوم للأبد',
    'home.benefitsTitle': 'لماذا يحب الآباء N\'Junior',
    'home.natural': '100% طبيعي',
    'home.naturalDesc': 'مصنوع من الطين الطبيعي ومواد غذائية. آمن للأطفال وللأرض!',
    'home.popularPop': 'الأكثر شعبية',
    'home.reusable': 'قابل لإعادة الاستخدام للأبد',
    'home.reusableDesc': 'لا ترميها أبداً! انقعها في الماء وأعد البناء مراراً وتكراراً.',
    'home.eduTitle': 'متعة تعليمية',
    'home.eduDesc': 'تطور الإبداع والمهارات الحركية والوعي المكاني من خلال اللعب.',
    'home.testimonialsTitle': 'بناؤون صغار سعداء',
    'home.ctaTitle': 'هل أنت مستعد للبدء في البناء؟',
    'home.ctaDesc': 'انضم إلى آلاف العائلات السعيدة التي تصنع مغامرات مذهلة بالطوب الطيني!',
    'home.ctaButton': 'ابدأ اليوم',
    'home.featuredHot': 'مميز',

    // Offers
    'offers.bogo': 'اشتري {buy} واحصل على {get} مجاناً!',
    'offers.percentOff': 'خصم {val}%',
    'offers.minTotal': 'للطلبات أكثر من {min} دج',
    'offers.fixedOff': 'خصم {val} دج',
    'offers.tiered': 'خصم يصل إلى {val}% - اشتري أكثر، وفر أكثر!',
    'offers.special': 'عرض خاص',
    
    // Video Section
    'video.title': 'شاهد N\'junior في العمل',
    'video.subtitle': 'شاهد كم هو سهل وممتع البناء بطوب الطين',

    // Footer Newsletter
    'footer.newsletterTitle': 'انضم إلى المرح! 🚀',
    'footer.newsletterDesc': 'اشترك للحصول على عروض خاصة وتنبيهات بالألعاب الجديدة ونصائح تربوية.',
    'footer.emailPlaceholder': 'أدخل بريدك الإلكتروني',
    'footer.subscribe': 'اشتراك',
    'footer.location': 'الجزائر العاصمة، الجزائر',

    // Admin
    'admin.portal': 'لوحة التحكم',
    'admin.dashboard': 'لوحة القيادة',
    'admin.orders': 'الطلبات',
    'admin.products': 'المنتجات',
    'admin.viewStore': 'عرض المتجر',
    'admin.logout': 'خروج',
    'admin.socials': 'التواصل',
    'admin.orders_pipeline': 'مسار الطلبات',
    'admin.manage_submissions': 'إدارة وتتبع طلبات العملاء',
    'admin.export_csv': 'تصدير CSV',
    'admin.total': 'المجموع',
    'admin.basicDetails': 'التفاصيل الأساسية',
    'admin.name': 'الاسم',
    'admin.description': 'الوصف',
    'admin.basePrice': 'السعر الأساسي',
    'admin.stockQuantity': 'الكمية في المخزن',
    'admin.variants': 'الخيارات',
    'admin.optional': '(اختياري)',
    'admin.addVariant': 'إضافة خيار',
    'admin.noVariants': 'لم يتم إضافة خيارات. سيتم بيع هذا المنتج كقطعة واحدة.',
    'admin.extraCost': 'تكلفة إضافية',
    'admin.stock': 'المخزن',
    'admin.productImages': 'صور المنتج',
    'admin.upload': 'رفع',
    'admin.saveProduct': 'حفظ المنتج',
    'admin.saving': 'جاري الحفظ...',
    'admin.imageRecommended': 'الموصى به: 800x800 بكسل أو أكبر. التنسيق المربع يعمل بشكل أفضل.',
    'admin.placeholderName': 'الحجم/اللون',
    'admin.allProducts': 'كل المنتجات',
    'admin.newProduct': 'منتج جديد',
    'admin.product': 'المنتج',
    'admin.price': 'السعر',
    'admin.edit': 'تعديل',
    'admin.left': 'متبقي',
    'admin.inStock': 'متوفر',
    'admin.noProductsFound': 'لم يتم العثور على منتجات. اضغط على "منتج جديد" للبدء!',
    'admin.productDetails': 'تفاصيل المنتج',
    'admin.viewingProductInfo': 'عرض المعلومات التفصيلية لهذا المنتج',

    // About
    'about.heroSubtitle': 'لأن كل طفل يستحق طفولة إبداعية، آمنة ومستدامة.',
    'about.ourStoryTitle': 'قصتنا',
    'about.ourStoryP1': "ولدت N'junior من ملاحظة بسيطة: يحب الأطفال البناء، لكن معظم الألعاب اليوم مصنوعة من بلاستيك يمكن التخلص منه مما يحد من الإبداع ويضر بالبيئة.",
    'about.ourStoryP2': "أردنا إعادة سحر البناء بمواد طبيعية حقيقية. باستخدام الطين - أحد أقدم لبنات البناء على وجه الأرض - أنشأنا لعبة ليست ممتعة فحسب، بل تعليمية وقابلة لإعادة الاستخدام للأبد.",
    'about.foundedIn': 'تأسست في الجزائر',
    'about.coreValues': 'قيمنا الأساسية',
    'about.ecoDesc': 'طوبنا مصنوع من الطين الطبيعي والغراء الخاص بنا صالح للأكل. صفر نفايات، متعة لا نهائية.',
    'about.safeDesc': 'السلامة هي أولويتنا. مواد غير سامة وصالحة للأكل يمكن للآباء الوثوق بها.',
    'about.eduDesc': 'تطوير المهارات المكانية والصبر والإبداع من خلال اللعب اليدوي.',
    'about.safetyTitle': 'معتمد من حيث السلامة',
    'about.safetyDesc': "تخضع جميع منتجات N'junior لاختبارات صارمة لضمان تلبيتها لأعلى معايير السلامة. الغراء السحري الخاص بنا طبيعي 100% وآمن إذا تم ابتلاعه عن طريق الخطأ.",

    // Contact
    'contact.title': 'تواصل معنا',
    'contact.subtitle': 'هل لديك أسئلة حول منتجاتنا أو طلبك؟ نحن هنا لمساعدتك في بناء أشياء مذهلة!',
    'contact.callUs': 'اتصل بنا',
    'contact.emailUs': 'راسلنا',
    'contact.ourStudio': 'استوديو الخاص بنا',
    'contact.visitByAppointment': 'الزيارات بموعد مسبق فقط',
    'contact.emailResponseTime': 'سنرد عليك في غضون 24 ساعة',
    'contact.firstName': 'الاسم الأول',
    'contact.lastName': 'اللقب',
    'contact.message': 'الرسالة',
    'contact.placeholderFirstName': 'أحمد',
    'contact.placeholderLastName': 'جزائري',
    'contact.placeholderEmail': 'ahmed@example.com',
    'contact.placeholderMessage': 'كيف يمكننا مساعدتك؟',
    'contact.sendMessage': 'إرسال الرسالة',
    'contact.success': 'تم إرسال الرسالة بنجاح!',

    // Privacy
    'privacy.title': 'سياسة الخصوصية',
    'privacy.lastUpdated': 'آخر تحديث',
    'privacy.collectTitle': '1. المعلومات التي نجمعها',
    'privacy.collectDesc': 'نجمع المعلومات التي تقدمها لنا مباشرة عند إجراء عملية شراء، بما في ذلك اسمك ورقم هاتفك وعنوان التسليم. هذه المعلومات مطلوبة لمعالجة وتسليم طلباتك عبر التراب الجزائري.',
    'privacy.useTitle': '2. كيف نستخدم معلوماتك',
    'privacy.useList1': 'معالجة وتلبية طلباتك',
    'privacy.useList2': 'التواصل معك بشأن حالة طلبك',
    'privacy.useList3': 'تحسين منتجاتنا وخدماتنا',
    'privacy.useList4': 'إرسال رسائل تسويقية لك (فقط إذا وافقت)',
    'privacy.securityTitle': '3. أمن البيانات',
    'privacy.securityDesc': 'يتم تخزين بياناتك بشكل آمن باستخدام بنية Supabase التحتية. نحن نطبق تدابير أمنية قياسية لحماية معلوماتك الشخصية من الوصول غير المصرح به أو الكشف عنها.',
    'privacy.sharingTitle': '4. المشاركة مع أطراف ثالثة',
    'privacy.sharingDesc': 'نحن نشارك معلوماتك فقط مع شركاء الخدمات اللوجستية الموثوق بهم في الجزائر لتسهيل التسليم. نحن لا نبيع بياناتك الشخصية لأطراف ثالثة.',
    'privacy.contactTitle': '5. Contact Us',
    'privacy.contactDesc': 'إذا كان لديك أي أسئلة حول سياسة الخصوصية هذه، يرجى الاتصال بنا على hello@njunior.dz.',

    // Terms
    'terms.title': 'شروط الخدمة',
    'terms.acceptanceTitle': '1. قبول الشروط',
    'terms.acceptanceDesc': "بالوصول إلى موقع N'junior واستخدامه، فإنك توافق على الامتثال لهذه الشروط والالتزام بها. إذا كنت لا توافق، يرجى عدم استخدام خدماتنا.",
    'terms.productTitle': '2. معلومات المنتج',
    'terms.productDesc': 'منتجاتنا مصنوعة من الطين الطبيعي. بينما نسعى جاهدين للتأكد من الدقة، فإن الاختلافات الطفيفة في اللون والملمس هي ميزات طبيعية للمواد الطبيعية. جميع مجموعات N\'junior مخصصة للأطفال من سن 3 سنوات فما فوق.',
    'terms.orderTitle': '3. الطلبات والدفع',
    'terms.orderDesc': 'حالياً، نوفر الدفع عند الاستلام (COD) لجميع الطلبات داخل الجزائر. بتقديم طلب، فإنك تلتزم بقبول التسليم ودفع المبلغ المتفق عليه عند الاستلام.',
    'terms.shippingTitle': '4. الشحن والتسليم',
    'terms.shippingDesc': 'تختلف أوقات التسليم حسب الولاية. نهدف إلى التسليم في غضون 2-5 أيام عمل. N\'junior ليست مسؤولة عن التأخير الناجم عن شركاء الخدمات اللوجستية.',
    'terms.usageTitle': '5. القابلية لإعادة الاستخدام والاستخدام',
    'terms.usageDesc': 'تم تصميم طوب N\'junior ليتم إعادة استخدامه عن طريق نقعه في الماء. قد يؤدي سوء استخدام المنتج (مثل استخدام مواد لاصقة غير مصرح بها) إلى تلف الطوب ولا تغطيه سياسة الإرجاع الخاصة بنا.',
    'terms.changesTitle': '6. التغييرات في الشروط',
    'terms.changesDesc': 'نحتفظ بالحق في تعديل هذه الشروط في أي وقت. استمرار استخدامك للموقع بعد التغييرات يعتبر قبولاً للشروط الجديدة.',
  },
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('ar');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLang = localStorage.getItem('language') as Language;
    if (savedLang && ['en', 'fr', 'ar'].includes(savedLang)) {
      setLanguage(savedLang);
    }
    setMounted(true);
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      <div dir={language === 'ar' ? 'rtl' : 'ltr'}>
        {/* Prevent hydration flickers by waiting for mount */}
        {mounted ? children : <div className="opacity-0">{children}</div>}
      </div>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
