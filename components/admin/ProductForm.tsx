'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Loader2, Upload, X, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { upsertProduct } from '@/app/actions/products'
import { supabase } from '@/lib/supabase'
import { useLanguage } from '@/contexts/LanguageContext'
import { useLoading } from '@/contexts/LoadingContext'

interface ProductFormProps {
  initialData?: any
}

  export function ProductForm({ initialData }: ProductFormProps) {
  const router = useRouter()
  const { t } = useLanguage()
  const { startLoading, stopLoading } = useLoading()
  const [isLoadingLocal, setIsLoadingLocal] = useState(false)
  // Determine initial images: if image_url exists, wrap in array, else empty
  const initialImages = initialData?.image_url ? [initialData.image_url] : []
  const [images, setImages] = useState<string[]>(initialImages)
  
  // Map DB variants to form variants
  const initialVariants = initialData?.variants?.map((v: any) => ({
      id: v.id,
      name_en: v.name_en,
      name_fr: v.name_fr,
      name_ar: v.name_ar,
      price_modifier: v.price_modifier,
      stock_quantity: v.stock_count // Map stock_count -> stock_quantity for form state
  })) || []

  const [variants, setVariants] = useState<any[]>(initialVariants)
  const [isUploading, setIsUploading] = useState(false)

  const defaultValues = {
    title_en: initialData?.name_en || '',
    title_fr: initialData?.name_fr || '',
    title_ar: initialData?.name_ar || '',
    description_en: initialData?.description_en || '',
    description_fr: initialData?.description_fr || '',
    description_ar: initialData?.description_ar || '',
    price: initialData?.price_numeric || '',
    stock_quantity: initialData?.stock_count || ''
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return

    setIsUploading(true)
    const file = e.target.files[0]
    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random()}.${fileExt}`
    const filePath = `${fileName}`

    try {
      const { error: uploadError } = await supabase.storage
        .from('products')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      const { data } = supabase.storage.from('products').getPublicUrl(filePath)
      
      setImages([...images, data.publicUrl])
      toast.success('Image uploaded!')
    } catch (error: any) {
      toast.error('Error uploading image: ' + error.message)
    } finally {
      setIsUploading(false)
    }
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const addVariant = () => {
    setVariants([
      ...variants, 
      { 
        id: `new-${Date.now()}`, 
        name_en: '', 
        name_fr: '', 
        name_ar: '', 
        price_modifier: 0, 
        stock_quantity: 0 
      }
    ])
  }

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index))
  }

  const updateVariant = (index: number, field: string, value: any) => {
    const newVariants = [...variants]
    newVariants[index] = { ...newVariants[index], [field]: value }
    setVariants(newVariants)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    startLoading()
    setIsLoadingLocal(true)

    const formData = new FormData(e.currentTarget)
    const data: any = Object.fromEntries(formData.entries())
    
    // Enrich with state data
    data.images = images
    data.variants = variants
    data.id = initialData?.id || 'new'

    try {
      await upsertProduct(data)
      toast.success('Product saved successfully!')
      router.push('/admin/products')
    } catch (error: any) {
      toast.error('Failed to save product: ' + error.message)
    } finally {
      setIsLoadingLocal(false)
      stopLoading()
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Basic Info */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-3xl border-0 shadow-sm">
            <CardContent className="p-6 space-y-4">
              <h3 className="font-bold text-lg text-primary mb-4">{t('admin.basicDetails')}</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t('admin.name')} (English)</Label>
                  <Input name="title_en" defaultValue={defaultValues.title_en} required className="bg-muted/10 border-0" />
                </div>
                <div className="space-y-2">
                  <Label>{t('admin.name')} (French)</Label>
                  <Input name="title_fr" defaultValue={defaultValues.title_fr} className="bg-muted/10 border-0" />
                </div>
                <div className="space-y-2">
                  <Label>{t('admin.name')} (Arabic)</Label>
                  <Input name="title_ar" defaultValue={defaultValues.title_ar} className="bg-muted/10 border-0 text-right" dir="rtl" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div className="space-y-2">
                  <Label>{t('admin.description')} (EN)</Label>
                  <Textarea name="description_en" defaultValue={defaultValues.description_en} className="bg-muted/10 border-0 min-h-[100px]" />
                </div>
                <div className="space-y-2">
                  <Label>{t('admin.description')} (FR)</Label>
                  <Textarea name="description_fr" defaultValue={defaultValues.description_fr} className="bg-muted/10 border-0 min-h-[100px]" />
                </div>
                <div className="space-y-2">
                  <Label>{t('admin.description')} (AR)</Label>
                  <Textarea name="description_ar" defaultValue={defaultValues.description_ar} className="bg-muted/10 border-0 min-h-[100px] text-right" dir="rtl" />
                </div>
              </div>

               <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t('admin.basePrice')} (DZD)</Label>
                  <Input name="price" type="number" step="0.01" defaultValue={defaultValues.price} required className="bg-muted/10 border-0 font-mono" />
                </div>
                <div className="space-y-2">
                  <Label>{t('admin.stockQuantity')}</Label>
                  <Input name="stock_quantity" type="number" defaultValue={defaultValues.stock_quantity} required className="bg-muted/10 border-0 font-mono" />
                </div>
              </div>
            </CardContent>
          </Card>

           {/* Variants Section */}
           <Card className="rounded-3xl border-0 shadow-sm">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between items-center mb-4">
                 <h3 className="font-bold text-lg text-primary">{t('admin.variants')} <span className="text-sm font-normal text-muted-foreground">{t('admin.optional')}</span></h3>
                 <Button type="button" onClick={addVariant} size="sm" variant="outline" className="rounded-full">
                    <Plus className="w-4 h-4 mr-2" />
                    {t('admin.addVariant')}
                 </Button>
              </div>

              {variants.length === 0 && (
                  <div className="text-sm text-center text-muted-foreground py-8 border-2 border-dashed rounded-xl">
                      {t('admin.noVariants')}
                  </div>
              )}
              
              <div className="space-y-4">
                {variants.map((variant, index) => (
                    <div key={variant.id} className="p-4 bg-muted/20 rounded-xl relative group">
                        <Button
                            type="button"
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 w-6 h-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => removeVariant(index)}
                        >
                            <Trash2 className="w-3 h-3" />
                        </Button>
                        <div className="grid grid-cols-3 gap-4 mb-2">
                            <Input 
                                placeholder={`${t('admin.placeholderName')} (EN)`} 
                                value={variant.name_en || ''} 
                                onChange={(e) => updateVariant(index, 'name_en', e.target.value)}
                                className="bg-white border-0 h-8 text-sm"
                            />
                             <Input 
                                placeholder={`${t('admin.placeholderName')} (FR)`} 
                                value={variant.name_fr || ''} 
                                onChange={(e) => updateVariant(index, 'name_fr', e.target.value)}
                                className="bg-white border-0 h-8 text-sm"
                            />
                             <Input 
                                placeholder={`${t('admin.placeholderName')} (AR)`} 
                                value={variant.name_ar || ''} 
                                onChange={(e) => updateVariant(index, 'name_ar', e.target.value)}
                                className="bg-white border-0 h-8 text-sm text-right"
                                dir="rtl"
                            />
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">{t('admin.extraCost')}:</span>
                                <Input 
                                    type="number"
                                    placeholder="0"
                                    value={variant.price_modifier ?? 0}
                                    onChange={(e) => updateVariant(index, 'price_modifier', e.target.value)}
                                    className="bg-white border-0 h-8 text-sm font-mono"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-muted-foreground">{t('admin.stock')}:</span>
                                <Input 
                                    type="number"
                                    placeholder="0"
                                    value={variant.stock_quantity ?? 0}
                                    onChange={(e) => updateVariant(index, 'stock_quantity', e.target.value)}
                                    className="bg-white border-0 h-8 text-sm font-mono"
                                />
                            </div>
                        </div>
                    </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Images & Meta */}
        <div className="space-y-6">
           <Card className="rounded-3xl border-0 shadow-sm bg-white">
            <CardContent className="p-6">
               <h3 className="font-bold text-lg text-primary mb-4">{t('admin.productImages')}</h3>
               <div className="grid grid-cols-2 gap-2 mb-4">
                    {images.map((img, i) => (
                        <div key={i} className="relative aspect-square rounded-lg overflow-hidden group">
                           <img src={img} alt="preview" className="w-full h-full object-cover" />
                           <button 
                                type="button" 
                                onClick={() => removeImage(i)}
                                className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X className="w-3 h-3" />
                           </button>
                        </div>
                    ))}
                    <div className="aspect-square rounded-lg border-2 border-dashed border-muted-foreground/20 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/10 transition-colors relative cursor-pointer">
                        {isUploading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Upload className="w-6 h-6 mb-2" />}
                        <span className="text-xs font-medium">{t('admin.upload')}</span>
                        <input 
                            type="file" 
                            className="absolute inset-0 opacity-0 cursor-pointer" 
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={isUploading}
                        />
                    </div>
               </div>
               <p className="text-xs text-muted-foreground">{t('admin.imageRecommended')}</p>
            </CardContent>
           </Card>

           <Button type="submit" className="w-full h-12 text-lg font-bold rounded-xl" disabled={isLoadingLocal}>
                {isLoadingLocal ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : t('admin.saveProduct')}
           </Button>
        </div>
      </div>
    </form>
  )
}
