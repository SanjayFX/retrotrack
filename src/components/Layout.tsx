import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'

export function Layout() {
  const location = useLocation()
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0, left: 0 })
  }, [location.pathname])

  return (
    <div className="h-screen bg-page text-text-primary flex relative overflow-hidden">
      {/* Background Dots Pattern with Radial Mask */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-40 mix-blend-plus-lighter"
        style={{
          backgroundImage: 'radial-gradient(circle at center, rgba(161, 161, 170, 0.4) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          maskImage: 'radial-gradient(circle at center, black 40%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(circle at center, black 40%, transparent 100%)'
        }}
      />

      {/* Fixed Sidebar */}
      <Sidebar />
      
      {/* Main Workspace Area */}
      <div className="flex flex-1 flex-col min-h-0 min-w-0 relative z-10">
        <Navbar />
        
        {/* Content Area */}
        <div ref={contentRef} className="min-h-0 flex-1 overflow-auto p-4 sm:p-5 lg:p-6">
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto max-w-7xl w-full"
          >
            <Outlet />
          </motion.main>
        </div>
      </div>
    </div>
  )
}
