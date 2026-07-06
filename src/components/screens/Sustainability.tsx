import { motion } from 'framer-motion';
import {
  Leaf,
  TrendingDown,
  PiggyBank,
  Award,
  Trophy,
  Target,
  Star,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import BottomNav from '../layout/BottomNav';
import Header from '../layout/Header';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import ProgressBar from '../ui/ProgressBar';

export default function Sustainability() {
  const { state } = useApp();
  const { sustainability: s } = state;

  const stats = [
    {
      label: 'CO₂ Reduced',
      value: `${s.totalCO2Saved} kg`,
      icon: Leaf,
      color: 'text-green-600',
      bg: 'bg-green-50',
      detail: 'Equivalent to 1 tree growing for 2 years',
    },
    {
      label: 'Money Saved',
      value: `RM ${s.totalMoneySaved.toFixed(2)}`,
      icon: PiggyBank,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      detail: 'From avoiding duplicate purchases & waste',
    },
    {
      label: 'Food Saved',
      value: `${s.totalFoodSaved} kg`,
      icon: TrendingDown,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      detail: 'Food prevented from going to landfill',
    },
  ];

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white border border-surface-200 rounded-xl p-3 shadow-md">
        <p className="text-surface-900 text-xs font-semibold mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} className="text-xs" style={{ color: p.color }}>
            {p.name}: {p.value} {p.name === 'CO₂ (kg)' ? 'kg' : p.name === 'Saved (RM)' ? 'RM' : 'kg'}
          </p>
        ))}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <Header
        title="My Impact"
        subtitle="Your sustainability journey"
      />

      <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-28 space-y-4">
        {/* Hero stat */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-green-50 to-surface-50 border-green-500/10" padding="lg">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-surface-600 text-xs mb-1">Total Environmental Impact</p>
                <p className="text-3xl font-extrabold text-surface-900">{s.totalCO2Saved} <span className="text-lg font-normal text-surface-600">kg CO₂</span></p>
              </div>
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
                <Leaf size={28} className="text-green-400" />
              </div>
            </div>
            <p className="text-surface-600 text-xs">
              You're making a real difference! Your efforts have saved the equivalent of{' '}
              <span className="text-green-400 font-semibold">{(s.totalCO2Saved / 2).toFixed(1)} trees</span> growing for a full year.
            </p>
          </Card>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-3 gap-3">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card padding="sm" className="text-center">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-2`}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <p className="text-lg font-bold text-surface-900">{stat.value}</p>
                <p className="text-[10px] text-surface-600 mt-0.5">{stat.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* CO2 Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card padding="lg">
            <h3 className="text-surface-900 text-sm font-semibold mb-1">Carbon Footprint Reduction</h3>
            <p className="text-surface-500 text-xs mb-4">Monthly CO₂ saved (kg)</p>
            <div className="h-[200px] -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.monthlyData}>
                  <defs>
                    <linearGradient id="co2Gradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#00000008" />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="co2Saved"
                    name="CO₂ (kg)"
                    stroke="#22c55e"
                    strokeWidth={2}
                    fill="url(#co2Gradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Money + Food chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card padding="lg">
            <h3 className="text-surface-900 text-sm font-semibold mb-1">Money & Food Saved</h3>
            <p className="text-surface-500 text-xs mb-4">Monthly breakdown</p>
            <div className="h-[200px] -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={s.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#00000008" />
                  <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 11, color: '#94a3b8' }}
                  />
                  <Bar dataKey="moneySaved" name="Saved (RM)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="foodSaved" name="Food (kg)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </motion.div>

        {/* Achievements */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={18} className="text-amber-600" />
            <h3 className="text-surface-900 text-sm font-semibold">Achievements</h3>
          </div>
          <div className="space-y-2">
            {s.achievements.map((ach) => (
              <Card key={ach.id} padding="md" className={`flex items-center gap-3 ${!ach.unlocked ? 'opacity-60' : ''}`}>
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    ach.unlocked ? 'bg-amber-100' : 'bg-surface-1000'
                  }`}
                >
                  {ach.unlocked ? ach.icon : <Lock size={18} className="text-surface-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className={`text-sm font-medium ${ach.unlocked ? 'text-surface-900' : 'text-surface-500'}`}>
                      {ach.name}
                    </p>
                    {ach.unlocked && (
                      <Badge variant="success">Unlocked</Badge>
                    )}
                  </div>
                  <p className="text-surface-500 text-[11px] truncate">{ach.description}</p>
                  {!ach.unlocked && (
                    <div className="mt-1.5">
                      <ProgressBar value={ach.progress} color="amber" size="sm" />
                    </div>
                  )}
                </div>
                {ach.unlocked && <Award size={18} className="text-amber-600 flex-shrink-0" />}
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Future tip */}
        <Card variant="glass" padding="lg">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="text-surface-900 text-sm font-semibold mb-1">Did You Know?</p>
              <p className="text-surface-600 text-xs leading-relaxed">
                If every household used GroSteady, we could reduce global food waste by{' '}
                <span className="text-green-400 font-semibold">up to 30%</span>. That's enough to feed 2 billion people!
              </p>
            </div>
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
