import * as React from 'react'
import { motion } from 'framer-motion'
import { ChevronDown, TrendingUp } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'

interface ActivityDataPoint {
  day: string
  value: number
}

interface ActivityChartCardProps {
  title?: string
  totalValue: string
  trend?: {
    value: number
    label: string
  }
  data: ActivityDataPoint[]
  className?: string
  dropdownOptions?: string[]
}

export const ActivityChartCard = ({
  title = 'Activity',
  totalValue,
  trend,
  data,
  className,
  dropdownOptions = ['Weekly', 'Monthly', 'Yearly'],
}: ActivityChartCardProps) => {
  const [selectedRange, setSelectedRange] = React.useState(dropdownOptions[0] || '')

  const maxValue = React.useMemo(
    () => data.reduce((max, item) => (item.value > max ? item.value : max), 0),
    [data],
  )

  const chartVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  }

  const barVariants = {
    hidden: { scaleY: 0, opacity: 0, transformOrigin: 'bottom' as const },
    visible: {
      scaleY: 1,
      opacity: 1,
      transformOrigin: 'bottom' as const,
      transition: {
        duration: 0.4,
        ease: [0.4, 0, 0.2, 1] as const,
      },
    },
  }

  return (
    <Card className={cn('w-full flex flex-col', className)} aria-labelledby="activity-card-title">
      <CardHeader className="p-4 pb-2">
        <div className="flex items-center justify-between">
          <CardTitle id="activity-card-title">{title}</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="flex items-center gap-1 text-sm">
                {selectedRange}
                <ChevronDown className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {dropdownOptions.map((option) => (
                <DropdownMenuItem key={option} onSelect={() => setSelectedRange(option)}>
                  {option}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center p-4 pt-0">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="flex flex-col shrink-0 min-w-[78px]">
            <p className="text-3xl font-bold tracking-tighter text-text-primary">{totalValue}</p>
            {trend && (
              <CardDescription className="flex items-center gap-1 mt-2 whitespace-nowrap">
                <TrendingUp className={cn("h-4 w-4", trend.value >= 0 ? "text-status-success" : "text-status-error")} />
                <span className={trend.value >= 0 ? "text-status-success" : "text-status-error"}>
                  {trend.value > 0 ? '+' : ''}{trend.value}%
                </span>
                <span className="ml-1">{trend.label}</span>
              </CardDescription>
            )}
          </div>

          <motion.div
            key={selectedRange}
            className="flex h-16 w-full items-end justify-between gap-3"
            variants={chartVariants}
            initial="hidden"
            animate="visible"
            aria-label="Activity chart"
          >
            {data.map((item, index) => (
              <div key={`${item.day}-${index}`} className="flex h-full flex-1 max-w-12 flex-col items-center justify-end gap-2">
                <motion.div
                  className="w-full max-w-9 rounded-[2px] bg-accent"
                  style={{
                    height: `${maxValue > 0 ? (item.value / maxValue) * 100 : 0}%`,
                  }}
                  variants={barVariants}
                  aria-label={`${item.day}: ${item.value} units`}
                />
                <span className="text-xs text-text-tertiary">{item.day}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </CardContent>
    </Card>
  )
}
