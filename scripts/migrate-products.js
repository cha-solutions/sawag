const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const products = [
  {
    sku: 'nj-starter-01',
    name_en: 'Starter Building Set',
    name_fr: 'Kit de construction débutant',
    name_ar: 'طقم البناء للمبتدئين',
    description_en: 'Perfect for young builders! Includes 50 clay bricks and edible clay adhesive to create small houses and structures.',
    description_fr: 'Parfait pour les jeunes constructeurs! Comprend 50 briques d\'argile et de la colle d\'argile comestible pour créer de petites maisons et structures.',
    description_ar: 'مثالي للبنائين الصغار! يتضمن 50 قطعة طوب طيني وغراء طيني صالح للأكل لإنشاء منازل وهياكل صغيرة.',
    features_en: JSON.stringify([
      '50 natural clay bricks',
      '100g edible clay adhesive',
      'Eco-friendly and reusable',
      'Safe for children 3+',
      'Includes instruction guide',
    ]),
    features_fr: JSON.stringify([
      '50 briques d\'argile naturelle',
      '100g de colle d\'argile comestible',
      'Écologique et réutilisable',
      'Sûr pour les enfants de 3 ans et plus',
      'Guide d\'instructions inclus',
    ]),
    features_ar: JSON.stringify([
      '50 قطعة طوب طيني طبيعي',
      '100 جرام غراء طيني صالح للأكل',
      'صديق للبيئة وقابل لإعادة الاستخدام',
      'آمن للأطفال من عمر 3 سنوات فما فوق',
      'يتضمن دليل التعليمات',
    ]),
    how_to_use_en: JSON.stringify([
      'Build your structure using clay bricks',
      'Apply edible clay between bricks',
      'Let dry for 24 hours',
      'To reuse: soak in water, separate, and rebuild',
    ]),
    how_to_use_fr: JSON.stringify([
      'Construisez votre structure avec des briques d\'argile',
      'Appliquez de l\'argile comestible entre les briques',
      'Laissez sécher pendant 24 heures',
      'Pour réutiliser: trempez dans l\'eau, séparez et reconstruisez',
    ]),
    how_to_use_ar: JSON.stringify([
      'ابنِ هيكلك باستخدام طوب الطين',
      'ضع الطين الصالح للأكل بين الطوب',
      'اتركه يجف لمدة 24 ساعة',
      'لإعادة الاستخدام: انقع في الماء، افصل، وأعد البناء',
    ]),
    price_numeric: 2999,
    price_display: '2999 DZD',
    image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80',
    stock_count: 100,
    status: 'active'
  },
  {
    sku: 'nj-deluxe-02',
    name_en: 'Deluxe Building Set',
    name_fr: 'Kit de construction de luxe',
    name_ar: 'طقم البناء الفاخر',
    description_en: 'For ambitious builders! 100 bricks with doors, windows, and roof pieces to create detailed structures.',
    description_fr: 'Pour les constructeurs ambitieux! 100 briques avec portes, fenêtres et pièces de toit pour créer des structures détaillées.',
    description_ar: 'للبنائين الطموحين! 100 قطعة طوب مع أبواب ونوافذ وقطع سقف لإنشاء هياكل مفصلة.',
    features_en: JSON.stringify([
      '100 natural clay bricks',
      '4 doors and 6 windows',
      '10 roof pieces',
      '200g edible clay adhesive',
      'Storage container included',
      'Detailed instruction booklet',
    ]),
    features_fr: JSON.stringify([
      '100 briques d\'argile naturelle',
      '4 portes et 6 fenêtres',
      '10 pièces de toit',
      '200g de colle d\'argile comestible',
      'Conteneur de rangement inclus',
      'Livret d\'instructions détaillé',
    ]),
    features_ar: JSON.stringify([
      '100 قطعة طوب طيني طبيعي',
      '4 أبواب و 6 نوافذ',
      '10 قطع سقف',
      '200 جرام غراء طيني صالح للأكل',
      'حاوية تخزين مضمنة',
      'كتيب تعليمات مفصل',
    ]),
    how_to_use_en: JSON.stringify([
      'Plan your building design',
      'Start with the foundation using clay bricks',
      'Add walls, windows, and doors',
      'Top with roof pieces',
      'Apply edible clay between all pieces',
      'Let dry completely before playing',
    ]),
    how_to_use_fr: JSON.stringify([
      'Planifiez votre conception de bâtiment',
      'Commencez par les fondations avec des briques d\'argile',
      'Ajoutez des murs, des fenêtres et des portes',
      'Terminez avec les pièces de toit',
      'Appliquez de l\'argile comestible entre toutes les pièces',
      'Laissez sécher complètement avant de jouer',
    ]),
    how_to_use_ar: JSON.stringify([
      'خطط لتصميم بنائك',
      'ابدأ بالأساس باستخدام طوب الطين',
      'أضف الجدران والنوافذ والأبواب',
      'أكمل بقطع السقف',
      'ضع الطين الصالح للأكل بين جميع القطع',
      'اتركه يجف تماماً قبل اللعب',
    ]),
    price_numeric: 4999,
    price_display: '4999 DZD',
    image_url: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=500&q=80',
    stock_count: 100,
    status: 'active'
  },
  {
    sku: 'nj-master-03',
    name_en: 'Master Builder Set',
    name_fr: 'Kit Maître Constructeur',
    name_ar: 'طقم البناء الماهر',
    description_en: 'The ultimate building experience! 200 pieces with advanced components for creating villages and complex structures.',
    description_fr: 'L\'expérience de construction ultime! 200 pièces avec des composants avancés pour créer des villages et des structures complexes.',
    description_ar: 'تجربة البناء المثلى! 200 قطعة مع مكونات متقدمة لإنشاء قرى وهياكل معقدة.',
    features_en: JSON.stringify([
      '200 natural clay bricks',
      '8 doors and 12 windows',
      '20 roof pieces',
      '500g edible clay adhesive',
      'Decorative elements',
      'Premium storage box',
      'Inspiration guide with 10 designs',
    ]),
    features_fr: JSON.stringify([
      '200 briques d\'argile naturelle',
      '8 portes et 12 fenêtres',
      '20 pièces de toit',
      '500g de colle d\'argile comestible',
      'Éléments décoratifs',
      'Boîte de rangement premium',
      'Guide d\'inspiration avec 10 designs',
    ]),
    features_ar: JSON.stringify([
      '200 قطعة طوب طيني طبيعي',
      '8 أبواب و 12 نافذة',
      '20 قطعة سقف',
      '500 جرام غراء طيني صالح للأكل',
      'عناصر زخرفية',
      'صندوق تخزين فاخر',
      'دليل إلهام مع 10 تصاميم',
    ]),
    how_to_use_en: JSON.stringify([
      'Choose a design from the inspiration guide or create your own',
      'Sort pieces by type for easy access',
      'Build multiple structures to create a village',
      'Use decorative elements for unique touches',
      'Apply edible clay adhesive carefully',
      'Let dry for 48 hours for large structures',
      'Soak in water when ready to rebuild',
    ]),
    how_to_use_fr: JSON.stringify([
      'Choisissez un design du guide d\'inspiration ou créez le vôtre',
      'Triez les pièces par type pour un accès facile',
      'Construisez plusieurs structures pour créer un village',
      'Utilisez des éléments décoratifs pour des touches uniques',
      'Appliquez soigneusement la colle d\'argile comestible',
      'Laissez sécher pendant 48 heures pour les grandes structures',
      'Trempez dans l\'eau lorsque vous êtes prêt à reconstruire',
    ]),
    how_to_use_ar: JSON.stringify([
      'اختر تصميماً من دليل الإلهام أو أنشئ تصميمك الخاص',
      'رتب القطع حسب النوع للوصول السهل',
      'ابنِ هياكل متعددة لإنشاء قرية',
      'استخدم العناصر الزخرفية للمسات فريدة',
      'ضع الغراء الطيني الصالح للأكل بعناية',
      'اتركه يجف لمدة 48 ساعة للهياكل الكبيرة',
      'انقع في الماء عندما تكون جاهزاً لإعادة البناء',
    ]),
    price_numeric: 8999,
    price_display: '8999 DZD',
    image_url: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=500&q=80',
    stock_count: 100,
    status: 'active'
  }
];

async function migrate() {
  console.log('Starting migration...');
  
  for (const product of products) {
    const { data, error } = await supabase
      .from('products')
      .upsert(product, { onConflict: 'sku' });
    
    if (error) {
      console.error(`Error migrating product ${product.sku}:`, error.message);
    } else {
      console.log(`Successfully migrated product ${product.sku}`);
    }
  }
  
  console.log('Migration finished!');
}

migrate();
