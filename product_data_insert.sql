-- N'Junior Product Data Migration
-- Run this in the Supabase SQL Editor

DELETE FROM products WHERE sku IN ('nj-starter-01', 'nj-deluxe-02', 'nj-master-03');

INSERT INTO products (
  sku, 
  name_en, name_fr, name_ar, 
  description_en, description_fr, description_ar, 
  features_en, features_fr, features_ar, 
  how_to_use_en, how_to_use_fr, how_to_use_ar, 
  price_numeric, price_display, image_url, stock_count, status
) VALUES 
(
  'nj-starter-01',
  'Starter Building Set',
  'Kit de construction débutant',
  'طقم البناء للمبتدئين',
  'Perfect for young builders! Includes 50 clay bricks and edible clay adhesive to create small houses and structures.',
  'Parfait pour les jeunes constructeurs! Comprend 50 briques d''argile et de la colle d''argile comestible pour créer de petites maisons et structures.',
  'مثالي للبنائين الصغار! يتضمن 50 قطعة طوب طيني وغراء طيني صالح للأكل لإنشاء منازل وهياكل صغيرة.',
  '["50 natural clay bricks", "100g edible clay adhesive", "Eco-friendly and reusable", "Safe for children 3+", "Includes instruction guide"]'::jsonb,
  '["50 briques d''argile naturelle", "100g de colle d''argile comestible", "Écologique et réutilisable", "Sûr pour les enfants de 3 ans et plus", "Guide d''instructions inclus"]'::jsonb,
  '["50 قطعة طوب طيني طبيعي", "100 جرام غراء طيني صالح للأكل", "صديق للبيئة وقابل لإعادة الاستخدام", "آمن للأطفال من عمر 3 سنوات فما فوق", "يتضمن دليل التعليمات"]'::jsonb,
  '["Build your structure using clay bricks", "Apply edible clay between bricks", "Let dry for 24 hours", "To reuse: soak in water, separate, and rebuild"]'::jsonb,
  '["Construisez votre structure avec des briques d''argile", "Appliquez de l''argile comestible entre les briques", "Laissez sécher pendant 24 heures", "Pour réutiliser: trempez dans l''eau, séparez et reconstruisez"]'::jsonb,
  '["ابنِ هيكلك باستخدام طوب الطين", "ضع الطين الصالح للأكل بين الطوب", "اتركه يجف لمدة 24 ساعة", "لإعادة الاستخدام: انقع في الماء، افصل، وأعد البناء"]'::jsonb,
  2999,
  '2999 DZD',
  'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80',
  100,
  'active'
),
(
  'nj-deluxe-02',
  'Deluxe Building Set',
  'Kit de construction de luxe',
  'طقم البناء الفاخر',
  'For ambitious builders! 100 bricks with doors, windows, and roof pieces to create detailed structures.',
  'Pour les constructeurs ambitieux! 100 briques avec portes, fenêtres et pièces de toit pour créer des structures détaillées.',
  'للبنائين الطموحين! 100 قطعة طوب مع أبواب ونوافذ وقطع سقف لإنشاء هياكل مفصلة.',
  '["100 natural clay bricks", "4 doors and 6 windows", "10 roof pieces", "200g edible clay adhesive", "Storage container included", "Detailed instruction booklet"]'::jsonb,
  '["100 briques d''argile naturelle", "4 portes et 6 fenêtres", "10 pièces de toit", "200g de colle d''argile comestible", "Conteneur de rangement inclus", "Livret d''instructions détaillé"]'::jsonb,
  '["100 قطعة طوب طيني طبيعي", "4 أبواب و 6 نوافذ", "10 قطع سقف", "200 جرام غراء طيني صالح للأكل", "حاوية تخزين مضمنة", "كتيب تعليمات مفصل"]'::jsonb,
  '["Plan your building design", "Start with the foundation using clay bricks", "Add walls, windows, and doors", "Top with roof pieces", "Apply edible clay between all pieces", "Let dry completely before playing"]'::jsonb,
  '["Planifiez votre conception de bâtiment", "Commencez par les fondations avec des briques d''argile", "Ajoutez des murs, des fenêtres et des portes", "Terminez avec les pièces de toit", "Appliquez de l''argile comestible entre toutes les pièces", "Laissez sécher complètement avant de jouer"]'::jsonb,
  '["خطط لتصميم بنائك", "ابدأ بالأساس باستخدام طوب الطين", "أضف الجدران والنوافذ والأبواب", "أكمل بقطع السقف", "ضع الطين الصالح للأكل بين جميع القطع", "اتركه يجف تماماً قبل اللعب"]'::jsonb,
  4999,
  '4999 DZD',
  'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&q=80',
  100,
  'active'
),
(
  'nj-master-03',
  'Master Builder Set',
  'Kit Maître Constructeur',
  'طقم البناء الماهر',
  'The ultimate building experience! 200 pieces with advanced components for creating villages and complex structures.',
  'L''expérience de construction ultime! 200 pièces avec des composants avancés pour créer des villages et des structures complexes.',
  'تجربة البناء المثلى! 200 قطعة مع مكونات متقدمة لإنشاء قرى وهياكل معقدة.',
  '["200 natural clay bricks", "8 doors and 12 windows", "20 roof pieces", "500g edible clay adhesive", "Decorative elements", "Premium storage box", "Inspiration guide with 10 designs"]'::jsonb,
  '["200 briques d''argile naturelle", "8 portes et 12 fenêtres", "20 pièces de toit", "500g de colle d''argile comestible", "Éléments décoratifs", "Boîte de rangement premium", "Guide d''inspiration avec 10 designs"]'::jsonb,
  '["200 قطعة طوب طيني طبيعي", "8 أبواب و 12 نافذة", "20 قطعة سقف", "500 جرام غراء طيني صالح للأكل", "عناصر زخرفية", "صندوق تخزين فاخر", "دليل إلهام مع 10 تصاميم"]'::jsonb,
  '["Choose a design from the inspiration guide or create your own", "Sort pieces by type for easy access", "Build multiple structures to create a village", "Use decorative elements for unique touches", "Apply edible clay adhesive carefully", "Let dry for 48 hours for large structures", "Soak in water when ready to rebuild"]'::jsonb,
  '["Choisissez un design du guide d''inspiration ou créez le vôtre", "Triez les pièces par type pour un accès facile", "Construisez plusieurs structures pour créer un village", "Utilisez des éléments décoratifs pour des touches uniques", "Appliquez soigneusement la colle d''argile comestible", "Laissez sécher pendant 48 heures pour les grandes structures", "Trempez dans l''eau lorsque vous êtes prêt à reconstruire"]'::jsonb,
  '["اختر تصميماً من دليل الإلهام أو أنشئ تصميمك الخاص", "رتب القطع حسب النوع للوصول السهل", "ابنِ هياكل متعددة لإنشاء قرية", "استخدم العناصر الزخرفية للمسات فريدة", "ضع الغراء الطيني الصالح للأكل بعناية", "اتركه يجف لمدة 48 ساعة للهياكل الكبيرة", "انقع في الماء عندما تكون جاهزاً لإعادة البناء"]'::jsonb,
  8999,
  '8999 DZD',
  'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=500&q=80',
  100,
  'active'
);
