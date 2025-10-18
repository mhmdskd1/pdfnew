'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { intermediarySchema, type IntermediaryFormData, type Intermediary } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from '@/components/ui/dialog';
import { Loader2, Save } from 'lucide-react';

interface IntermediaryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intermediary?: Intermediary | null;
  onSuccess?: () => void;
}

export function IntermediaryForm({ 
  open, 
  onOpenChange, 
  intermediary, 
  onSuccess 
}: IntermediaryFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<IntermediaryFormData>({
    resolver: zodResolver(intermediarySchema),
    defaultValues: {
      name: '',
      type: 'intermediary',
      email: '',
      phone: '',
      initialBalance: 0,
      notes: '',
    },
  });

  // تحميل بيانات الوسيط للتعديل
  useEffect(() => {
    if (intermediary) {
      form.reset({
        name: intermediary.name,
        type: intermediary.type,
        email: intermediary.email || '',
        phone: intermediary.phone || '',
        initialBalance: Number(intermediary.initialBalance) || 0,
        notes: intermediary.notes || '',
      });
    }
  }, [intermediary, form]);

  // Mutation لحفظ الوسيط
  const saveIntermediaryMutation = useMutation({
    mutationFn: async (data: IntermediaryFormData) => {
      const url = intermediary ? `/api/intermediaries/${intermediary.id}` : '/api/intermediaries';
      const method = intermediary ? 'PATCH' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      toast({
        title: intermediary ? 'تم تحديث الوسيط' : 'تم إضافة الوسيط',
        description: intermediary ? 'تم حفظ التعديلات بنجاح' : 'تم إضافة الوسيط الجديد بنجاح',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: ['intermediaries'] });
      onSuccess?.();
      handleClose();
    },
    onError: (error: any) => {
      toast({
        title: 'خطأ',
        description: error.message,
        variant: 'error',
      });
    },
  });

  const onSubmit = (data: IntermediaryFormData) => {
    saveIntermediaryMutation.mutate(data);
  };

  const handleClose = () => {
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {intermediary ? 'تعديل بيانات الوسيط' : 'إضافة وسيط جديد'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم الوسيط *</Label>
            <Input
              id="name"
              {...form.register('name')}
              placeholder="اسم الوسيط أو الممول"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-red-600">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">نوع الوسيط *</Label>
            <Select
              value={form.watch('type')}
              onValueChange={(value) => form.setValue('type', value as 'intermediary' | 'financer')}
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر نوع الوسيط" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="intermediary">وسيط</SelectItem>
                <SelectItem value="financer">ممول</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.type && (
              <p className="text-sm text-red-600">
                {form.formState.errors.type.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <Input
              id="email"
              type="email"
              {...form.register('email')}
              placeholder="example@email.com"
            />
            {form.formState.errors.email && (
              <p className="text-sm text-red-600">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <Input
              id="phone"
              {...form.register('phone')}
              placeholder="+31 6 12345678"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="initialBalance">الرصيد الافتتاحي (يورو)</Label>
            <Input
              id="initialBalance"
              type="number"
              step="0.01"
              {...form.register('initialBalance', { valueAsNumber: true })}
              placeholder="0.00"
            />
            {form.formState.errors.initialBalance && (
              <p className="text-sm text-red-600">
                {form.formState.errors.initialBalance.message}
              </p>
            )}
            <p className="text-xs text-gray-600">
              الرصيد الافتتاحي سيتم إضافته إلى الرصيد الحالي
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">ملاحظات</Label>
            <Textarea
              id="notes"
              {...form.register('notes')}
              placeholder="أي ملاحظات إضافية"
              rows={3}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
            >
              إلغاء
            </Button>
            <Button 
              type="submit"
              disabled={saveIntermediaryMutation.isPending}
            >
              {saveIntermediaryMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 ml-2" />
                  {intermediary ? 'تحديث' : 'حفظ'}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}