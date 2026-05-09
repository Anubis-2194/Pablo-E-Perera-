import { useEffect, useState, useMemo } from 'react';
import { activityService } from '../services/activityService';
import { Activity } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  isWithinInterval, 
  startOfYear, 
  endOfYear,
  getWeek,
  parseISO
} from 'date-fns';
import { es } from 'date-fns/locale';
import { Users, UserIcon, BabyIcon, Calendar as CalendarIcon, TrendingUp } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const COLORS = ['#6366f1', '#0f172a', '#94a3b8', '#cbd5e1'];

export function ActivityDashboard() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeFilter, setTimeFilter] = useState<'all' | 'year' | 'month' | 'week'>('all');

  useEffect(() => {
    const fetchActivities = async () => {
      const data = await activityService.getAllActivities();
      setActivities(data);
      setLoading(false);
    };
    fetchActivities();
  }, []);

  const filteredActivities = useMemo(() => {
    const now = new Date();
    return activities.filter(activity => {
      const activityDate = parseISO(activity.date);
      if (timeFilter === 'year') {
        return isWithinInterval(activityDate, { start: startOfYear(now), end: endOfYear(now) });
      }
      if (timeFilter === 'month') {
        return isWithinInterval(activityDate, { start: startOfMonth(now), end: endOfMonth(now) });
      }
      if (timeFilter === 'week') {
        return isWithinInterval(activityDate, { start: startOfWeek(now), end: endOfWeek(now) });
      }
      return true;
    });
  }, [activities, timeFilter]);

  const stats = useMemo(() => {
    return filteredActivities.reduce((acc, curr) => ({
      total: acc.total + Number(curr.totalParticipants),
      boys: acc.boys + Number(curr.childrenBoys),
      girls: acc.girls + Number(curr.childrenGirls),
      men: acc.men + Number(curr.adultsMen),
      women: acc.women + Number(curr.adultsWomen),
    }), { total: 0, boys: 0, girls: 0, men: 0, women: 0 });
  }, [filteredActivities]);

  const areaData = useMemo(() => {
    const map: Record<string, number> = {};
    filteredActivities.forEach(a => {
      map[a.area] = (map[a.area] || 0) + Number(a.totalParticipants);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredActivities]);

  const demographicData = [
    { name: 'Niños', value: stats.boys },
    { name: 'Niñas', value: stats.girls },
    { name: 'Hombres', value: stats.men },
    { name: 'Mujeres', value: stats.women },
  ];

  const trendData = useMemo(() => {
    const map: Record<string, number> = {};
    const sorted = [...filteredActivities].sort((a, b) => a.date.localeCompare(b.date));
    
    sorted.forEach(a => {
      const dateStr = format(parseISO(a.date), 'dd/MM');
      map[dateStr] = (map[dateStr] || 0) + Number(a.totalParticipants);
    });
    
    return Object.entries(map).map(([date, value]) => ({ date, value }));
  }, [filteredActivities]);

  if (loading) return <div className="p-8 text-center text-slate-400 font-mono text-xs">ANALIZANDO DATOS...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-bold text-slate-800 tracking-tight">Estadísticas Clave</h3>
          <p className="text-slate-500 text-xs font-medium">Impacto generado en los registros actuales</p>
        </div>
        <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
          {(['week', 'month', 'year', 'all'] as const).map((filter) => (
            <Button
              key={filter}
              variant="ghost"
              size="sm"
              onClick={() => setTimeFilter(filter)}
              className={`text-[10px] font-bold uppercase tracking-widest h-8 px-4 rounded-lg transition-all ${
                timeFilter === filter ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:bg-white/50'
              }`}
            >
              {filter === 'all' ? 'TODO' : filter === 'week' ? 'Semana' : filter === 'month' ? 'Mes' : 'Año'}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Participantes</CardTitle>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-500 group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 tracking-tighter">{stats.total}</div>
            <div className="text-[10px] text-green-500 font-bold mt-1 uppercase tracking-wider">Actividad Activa</div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Adultos</CardTitle>
            <div className="p-2 bg-slate-100 rounded-xl text-slate-600 group-hover:scale-110 transition-transform">
              <UserIcon className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 tracking-tighter">{stats.men + stats.women}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-wider">{stats.men} HOMBRES / {stats.women} MUJERES</div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Infancia</CardTitle>
            <div className="p-2 bg-indigo-50 rounded-xl text-indigo-500 group-hover:scale-110 transition-transform">
              <BabyIcon className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 tracking-tighter">{stats.boys + stats.girls}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-wider">{stats.boys} NIÑOS / {stats.girls} NIÑAS</div>
          </CardContent>
        </Card>

        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Eventos</CardTitle>
            <div className="p-2 bg-slate-100 rounded-xl text-slate-600 group-hover:scale-110 transition-transform">
              <CalendarIcon className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-black text-slate-900 tracking-tighter italic">{filteredActivities.length}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-wider">REGISTROS COMPLETADOS</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm p-8">
          <CardHeader className="p-0 pb-10 flex flex-row items-center justify-between">
            <h3 className="font-bold text-slate-700 tracking-tight">Evolución Semanal</h3>
            <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
          </CardHeader>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }} 
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '11px', color: '#fff' }}
                  itemStyle={{ color: '#818cf8' }}
                />
                <Line 
                  type="stepAfter" 
                  dataKey="value" 
                  stroke="#6366f1" 
                  strokeWidth={3} 
                  dot={{ r: 0 }} 
                  activeDot={{ r: 6, fill: '#6366f1', strokeWidth: 0 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm p-8">
          <CardHeader className="p-0 pb-10">
            <h3 className="font-bold text-slate-700 tracking-tight">Distribución Demográfica</h3>
          </CardHeader>
          <div className="h-[280px] flex items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={demographicData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={95}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {demographicData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend layout="horizontal" verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700, paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="bg-white rounded-[32px] border-slate-100 shadow-sm p-8 lg:col-span-2">
          <CardHeader className="p-0 pb-10">
            <h3 className="font-bold text-slate-700 tracking-tight">Impacto por Áreas de Gestión</h3>
          </CardHeader>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={areaData} layout="vertical" barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 700 }} 
                  width={120}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                />
                <Bar dataKey="value" fill="#0f172a" radius={[0, 12, 12, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
