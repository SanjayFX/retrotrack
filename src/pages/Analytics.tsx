import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { RadialBar, RadialBarChart } from 'recharts'
import { EmptyState } from '../components/EmptyState'
import { LoadingSkeleton } from '../components/LoadingSkeleton'
import { useAnalytics } from '../hooks/useAnalytics'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import IncidentReportCard from '@/components/ui/area-chart-2'
import { Chart, ChartTooltip as RadialTooltip, ChartTooltipContent as RadialTooltipContent, type ChartConfig } from '@/components/ui/radial-chart'

const pieColors = ['#FF8000', '#F59E0B', '#3B82F6', '#10B981']
const axisColor = '#71717A'

export function Analytics() {
  const { analytics, loading } = useAnalytics()

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-surface border border-border-glow p-3 shadow-[0_0_15px_rgba(255,128,0,0.15)]">
          <p className="text-[10px] font-mono text-text-tertiary uppercase tracking-widest mb-1">{label || payload[0].name}</p>
          <p className="text-sm font-semibold text-text-primary">
            {payload[0].value} <span className="text-xs text-text-tertiary font-normal px-1">{payload[0].dataKey === 'completionRate' ? '%' : 'Items'}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="grid gap-3 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => <LoadingSkeleton key={index} className="h-[220px] rounded-none border border-border-base" />)}
      </div>
    )
  }

  if (analytics.velocity.length === 0) {
    return <EmptyState title="Insufficient Telemetry" description="Gather more sprint data to generate completion and velocity metrics." />
  }

  const containerClass = "border border-border-base bg-surface p-4 relative overflow-hidden group"
  const radialChartData = [
    { category: 'Completed', value: analytics.completionRate.find((entry) => entry.name === 'done')?.value ?? 0, fill: 'var(--color-completed)' },
    { category: 'In Progress', value: analytics.completionRate.find((entry) => entry.name === 'in_progress')?.value ?? 0, fill: 'var(--color-progress)' },
    { category: 'Todo', value: analytics.completionRate.find((entry) => entry.name === 'todo')?.value ?? 0, fill: 'var(--color-todo)' },
  ]

  const radialConfig = {
    completed: { label: 'Completed', color: '#10B981' },
    progress: { label: 'In Progress', color: '#3B82F6' },
    todo: { label: 'Todo', color: '#F59E0B' },
  } satisfies ChartConfig

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 pb-3 border-b border-border-base">
        <h1 className="text-xl font-semibold tracking-tight text-text-primary">Telemetry</h1>
        <p className="text-sm text-text-tertiary font-mono uppercase tracking-wider">
          System performance and analytics
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={containerClass}>
          <div className="absolute top-0 left-0 w-[2px] h-full bg-transparent group-hover:bg-accent transition-colors"></div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase">Velocity</p>
          <h2 className="mt-1 text-lg font-medium text-text-primary">Sprint throughput</h2>
          <div className="mt-4 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.velocity}>
                <XAxis dataKey="sprint" stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(255,128,0,0.05)'}} />
                <Bar dataKey="completed" fill="#FF8000" radius={[2, 2, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={containerClass}>
          <div className="absolute top-0 left-0 w-[2px] h-full bg-transparent group-hover:bg-accent transition-colors"></div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase">Velocity trend</p>
          <h2 className="mt-1 text-lg font-medium text-text-primary">Sprint completion trajectory</h2>
          <div className="mt-4 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics.velocity}>
                <XAxis dataKey="sprint" stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
                <Tooltip content={<CustomTooltip />} cursor={{stroke: 'rgba(255,128,0,0.18)'}} />
                <Line
                  type="monotone"
                  dataKey="completionRate"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 3, strokeWidth: 2, fill: '#09090b' }}
                  activeDot={{ r: 5 }}
                  name="Completion rate"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={containerClass}>
          <div className="absolute top-0 left-0 w-[2px] h-full bg-transparent group-hover:bg-status-success transition-colors"></div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase">Completion rate</p>
          <h2 className="mt-1 text-lg font-medium text-text-primary">Status distribution</h2>
          <div className="mt-4 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie data={analytics.completionRate} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} stroke="none" paddingAngle={2}>
                  {analytics.completionRate.map((entry, index) => <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={containerClass}>
          <div className="absolute top-0 left-0 w-[2px] h-full bg-transparent group-hover:bg-status-info transition-colors"></div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase">Themes</p>
          <h2 className="mt-1 text-lg font-medium text-text-primary">Retro category balance</h2>
          <div className="mt-4 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.themeDistribution}>
                <XAxis dataKey="name" stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke={axisColor} fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip content={<CustomTooltip />} cursor={{fill: 'rgba(59,130,246,0.05)'}} />
                <Bar dataKey="value" fill="#3B82F6" radius={[2, 2, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className={containerClass}>
          <div className="absolute top-0 left-0 w-[2px] h-full bg-transparent group-hover:bg-status-danger transition-colors"></div>
          <p className="text-[10px] font-mono tracking-[0.2em] text-text-tertiary uppercase">Priority mix</p>
          <h2 className="mt-1 text-lg font-medium text-text-primary">Urgency breakdown</h2>
          <div className="mt-4 h-[170px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<CustomTooltip />} />
                <Pie data={analytics.priorityBreakdown} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} stroke="none" paddingAngle={2}>
                  {analytics.priorityBreakdown.map((entry, index) => <Cell key={entry.name} fill={pieColors[(index + 1) % pieColors.length]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="items-center p-4 pb-1 text-center">
            <CardTitle>Status Overview</CardTitle>
            <CardDescription>Status mix by action state</CardDescription>
          </CardHeader>
          <CardContent className="flex-1 p-4 pt-0">
            <Chart config={radialConfig} className="mx-auto aspect-square max-h-[190px]">
              <RadialBarChart data={radialChartData} innerRadius={24} outerRadius={82}>
                <RadialTooltip cursor={false} content={<RadialTooltipContent hideLabel nameKey="category" />} />
                <RadialBar dataKey="value" background />
              </RadialBarChart>
            </Chart>
          </CardContent>
        </Card>

        <IncidentReportCard report={analytics.incidentReport} />
      </div>
    </div>
  )
}
