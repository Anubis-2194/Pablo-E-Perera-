import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { activityService } from '../services/activityService';

const formSchema = z.object({
  area: z.string().min(2, 'El área es requerida'),
  activityName: z.string().min(2, 'El nombre de la actividad es requerido'),
  date: z.string().min(1, 'La fecha es requerida'),
  childrenBoys: z.coerce.number().min(0),
  childrenGirls: z.coerce.number().min(0),
  adultsMen: z.coerce.number().min(0),
  adultsWomen: z.coerce.number().min(0),
  observations: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export function ActivityForm({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      area: '',
      activityName: '',
      date: new Date().toISOString().split('T')[0],
      childrenBoys: 0,
      childrenGirls: 0,
      adultsMen: 0,
      adultsWomen: 0,
      observations: '',
    },
  });

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const totalParticipants = 
        Number(values.childrenBoys) + 
        Number(values.childrenGirls) + 
        Number(values.adultsMen) + 
        Number(values.adultsWomen);

      await activityService.addActivity({
        ...values,
        observations: values.observations || '',
        totalParticipants,
      } as any);
      
      form.reset();
      setOpen(false);
      onSuccess();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger 
        render={
          <Button className="bg-indigo-600 text-white hover:bg-indigo-700 px-6 h-11 rounded-xl font-bold text-xs tracking-widest shadow-lg shadow-indigo-200 transition-all active:scale-95">
            <Plus className="w-4 h-4" />
            NUEVO REGISTRO
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[480px] rounded-[32px] border-none shadow-2xl p-0 overflow-hidden">
        <div className="bg-slate-900 p-8 text-white">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
              <DialogTitle className="text-2xl font-black tracking-tight">Nuevo Registro</DialogTitle>
            </div>
            <DialogDescription className="text-slate-400 text-xs font-medium">
              Completa los datos demográficos de la actividad
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-8 bg-white">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="area"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Área de Gestión</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej. Recreación" {...field} className="h-11 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium text-sm" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Fecha</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} className="h-11 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 transition-all text-sm" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="activityName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Nombre de la Actividad</FormLabel>
                    <FormControl>
                      <Input placeholder="Ej. Taller de Arte Digital" {...field} className="h-11 rounded-xl bg-slate-50 border-slate-200 focus:border-indigo-500 transition-all font-medium text-sm" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-4 gap-3 pt-2">
                <FormField
                  control={form.control}
                  name="childrenBoys"
                  render={({ field }) => (
                    <FormItem className="text-center">
                      <FormLabel className="text-[9px] font-black text-slate-400 uppercase">Niños</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="h-11 text-center font-bold bg-slate-50 rounded-xl" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="childrenGirls"
                  render={({ field }) => (
                    <FormItem className="text-center">
                      <FormLabel className="text-[9px] font-black text-slate-400 uppercase">Niñas</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="h-11 text-center font-bold bg-slate-50 rounded-xl" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="adultsMen"
                  render={({ field }) => (
                    <FormItem className="text-center">
                      <FormLabel className="text-[9px] font-black text-slate-400 uppercase">Hombres</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="h-11 text-center font-bold bg-slate-50 rounded-xl" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="adultsWomen"
                  render={({ field }) => (
                    <FormItem className="text-center">
                      <FormLabel className="text-[9px] font-black text-slate-400 uppercase">Mujeres</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} className="h-11 text-center font-bold bg-slate-50 rounded-xl" />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="observations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Notas adicionales</FormLabel>
                    <FormControl>
                      <Input placeholder="Alguna observación relevante..." {...field} className="h-11 rounded-xl bg-slate-50 border-slate-200 transition-all text-xs" />
                    </FormControl>
                  </FormItem>
                )}
              />

              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-slate-900 text-white hover:bg-indigo-600 transition-all h-12 rounded-2xl font-black text-xs tracking-[0.1em] mt-4 shadow-xl shadow-slate-200"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'CONFIRMAR REGISTRO'}
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
