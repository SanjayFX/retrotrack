import { useMemo, useState } from 'react'
import {
  Area,
  Count,
  Gradient,
  GradientStop,
  Gridline,
  GridlineSeries,
  Line,
  LinearXAxis,
  LinearXAxisTickLabel,
  LinearXAxisTickSeries,
  LinearYAxis,
  LinearYAxisTickSeries,
  StackedAreaChart,
  StackedAreaSeries,
} from 'reaviz'
import { motion } from 'framer-motion'
import type { IncidentReportSnapshot } from '@/types/domain'

const statusColors = ['#F59E0B', '#FF8000', '#10B981']

function IncidentReportCard({ report }: { report: IncidentReportSnapshot }) {
  const [timeRange, setTimeRange] = useState('last-7-days')

  const chartData = useMemo(() => {
    const daysToDisplay = timeRange === 'last-90-days' ? 90 : timeRange === 'last-30-days' ? 30 : 7
    return report.series.map((series) => ({
      ...series,
      data: series.data.slice(-daysToDisplay),
    }))
  }, [report.series, timeRange])

  return (
    <div className="flex flex-col justify-between bg-surface rounded-sm border border-border-base w-full h-full min-h-[360px] overflow-hidden">
      <div className="flex justify-between items-center p-4 pb-3 border-b border-border-dim">
        <h3 className="text-lg text-text-primary font-semibold">Action Flow Report</h3>
        <select
          value={timeRange}
          onChange={(event) => setTimeRange(event.target.value)}
          aria-label="Select time range"
          className="bg-page border border-border-base text-text-primary px-2 py-1.5 text-sm rounded-sm focus:outline-none focus:ring-1 focus:ring-accent"
        >
          <option value="last-7-days">Last 7 Days</option>
          <option value="last-30-days">Last 30 Days</option>
          <option value="last-90-days">Last 90 Days</option>
        </select>
      </div>

      <div className="flex flex-wrap gap-x-5 gap-y-2 px-4 pt-3 text-xs text-text-tertiary">
        {chartData.map((series, index) => (
          <div key={series.key} className="flex items-center gap-2">
            <div className="w-3 h-3" style={{ backgroundColor: statusColors[index % statusColors.length] }} />
            {series.key}
          </div>
        ))}
      </div>

      <div className="px-2">
        <StackedAreaChart
          id="stacked-incident-chart"
          height={145}
          data={chartData}
          xAxis={
            <LinearXAxis
              type="time"
              tickSeries={
                <LinearXAxisTickSeries
                  tickSize={8}
                  label={
                    <LinearXAxisTickLabel
                      format={(value: Date) =>
                        new Date(value).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' })
                      }
                      fill="#71717A"
                    />
                  }
                />
              }
            />
          }
          yAxis={<LinearYAxis axisLine={null} tickSeries={<LinearYAxisTickSeries line={null} label={null} tickSize={8} />} />}
          series={
            <StackedAreaSeries
              line={<Line strokeWidth={2} />}
              area={
                <Area
                  color="transparent"
                  gradient={
                    <Gradient
                      stops={[
                        <GradientStop key="s1" stopOpacity={0} />,
                        <GradientStop key="s2" offset="80%" stopOpacity={0.2} />,
                      ]}
                    />
                  }
                />
              }
              colorScheme={statusColors}
            />
          }
          gridlines={<GridlineSeries line={<Gridline strokeColor="#27272A" />} />}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 px-4 py-3 border-t border-border-dim">
        <div>
          <span className="text-xs text-text-tertiary">Critical Incidents</span>
          <div className="flex items-center gap-2 mt-1">
            <Count className="font-mono text-2xl font-semibold text-text-primary" from={0} to={report.criticalCount} />
            <span className={report.criticalTrend.startsWith('-') ? 'text-status-success text-xs' : 'text-status-danger text-xs'}>{report.criticalTrend}</span>
          </div>
        </div>
        <div>
          <span className="text-xs text-text-tertiary">Total Incidents</span>
          <div className="flex items-center gap-2 mt-1">
            <Count className="font-mono text-2xl font-semibold text-text-primary" from={0} to={report.totalCount} />
            <span className={report.totalTrend.startsWith('-') ? 'text-status-success text-xs' : 'text-text-tertiary text-xs'}>{report.totalTrend}</span>
          </div>
        </div>
      </div>

      <div className="px-4 pb-4 divide-y divide-border-dim">
        {report.metrics.map((metric, index) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index }}
            className="flex justify-between items-center py-2"
          >
            <span className="text-xs text-text-tertiary">{metric.label}</span>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold text-text-primary">{metric.value}</span>
              <span className={metric.trend.startsWith('-') || metric.trend === 'Clear' ? 'text-status-success' : 'text-text-tertiary'}>
                {metric.trend}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default IncidentReportCard
