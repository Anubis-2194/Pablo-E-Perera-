import { useEffect, useState } from 'react';
import { activityService } from '../services/activityService';
import { Activity } from '../types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Filter, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export function ActivityList() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchActivities = async () => {
    setLoading(true);
    const data = await activityService.getAllActivities();
    setActivities(data);
    setFilteredActivities(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  useEffect(() => {
    const filtered = activities.filter(a => 
      a.activityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.area.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredActivities(filtered);
  }, [searchTerm, activities]);

  const handleDelete = async (id: string) => {
    if (confirm('¿Estás seguro de eliminar este registro?')) {
      await activityService.deleteActivity(id);
      fetchActivities();
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-stone-400 font-mono text-xs">CARGANDO REGISTROS...</div>;
  }

  return (
    <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm overflow-hidden">
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 py-6 px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle className="font-bold text-slate-800 tracking-tight">Historial de Registros</CardTitle>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Buscar por actividad o área..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 text-xs font-medium rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 bg-white transition-all"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/30">
              <TableRow className="hover:bg-transparent border-slate-100">
                <TableHead className="w-[140px] font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 pl-8">Fecha</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Área Gestión</TableHead>
                <TableHead className="font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Actividad</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-[0.2em] text-slate-400">Total</TableHead>
                <TableHead className="text-right font-black text-[10px] uppercase tracking-[0.2em] text-slate-400 pr-8"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredActivities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-400 text-sm font-medium italic">
                    Sin registros para mostrar.
                  </TableCell>
                </TableRow>
              ) : (
                filteredActivities.map((activity) => (
                  <TableRow key={activity.id} className="group hover:bg-slate-50/50 transition-colors border-slate-50">
                    <TableCell className="font-bold text-xs text-slate-500 pl-8">
                      {format(new Date(activity.date), 'dd MMM, yyyy', { locale: es })}
                    </TableCell>
                    <TableCell>
                      <span className="text-[10px] font-black px-2.5 py-1 bg-indigo-50 rounded-lg text-indigo-600 uppercase tracking-tight">
                        {activity.area}
                      </span>
                    </TableCell>
                    <TableCell className="font-bold text-sm text-slate-700">
                      {activity.activityName}
                    </TableCell>
                    <TableCell className="text-right font-black text-sm text-slate-900">
                      {activity.totalParticipants}
                    </TableCell>
                    <TableCell className="text-right pr-8">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        onClick={() => activity.id && handleDelete(activity.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
