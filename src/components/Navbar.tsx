import { Bell, Command, ExternalLink, LogOut, Search, User, Settings as SettingsIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect, useMemo } from 'react'
import toast from 'react-hot-toast'
import { initials } from '../lib/utils'
import { useAuth } from '../hooks/useAuth'
import { useActionItems } from '../hooks/useActionItems'
import { useSprints } from '../hooks/useSprints'

export function Navbar() {
  const navigate = useNavigate()
  const { profile, signOut, isDemoMode } = useAuth()
  const { actionItems } = useActionItems()
  const { sprints } = useSprints(profile?.id)
  
  const [showNotifs, setShowNotifs] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  
  const notifRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const openActions = actionItems.filter((item) => item.status !== 'done')
  const activeSprints = sprints.filter((sprint) => sprint.status === 'active')
  const notificationEvents = [
    ...activeSprints.slice(0, 2).map((sprint) => ({
      id: `sprint-${sprint.id}`,
      title: 'Active sprint running',
      detail: sprint.name,
      tone: 'text-accent',
      to: '/sprints',
    })),
    ...openActions.slice(0, 4).map((item) => ({
      id: `action-${item.id}`,
      title: item.priority === 'high' ? 'High priority action' : 'Open action item',
      detail: item.title,
      tone: item.priority === 'high' ? 'text-status-danger' : 'text-text-secondary',
      to: '/actions',
    })),
  ]
  const unreadCount = notificationEvents.length

  const searchResults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return []

    const routes = [
      { id: 'route-dashboard', label: 'Overview', detail: 'System overview dashboard', to: '/dashboard' },
      { id: 'route-planner', label: 'Kanban Planner', detail: 'Plan and assign action items', to: '/planner' },
      { id: 'route-sprints', label: 'Retro Boards', detail: 'Sprint retrospective boards', to: '/sprints' },
      { id: 'route-actions', label: 'Action Items', detail: 'Search and update action queue', to: '/actions' },
      { id: 'route-analytics', label: 'Telemetry', detail: 'Analytics and sprint metrics', to: '/analytics' },
      { id: 'route-settings', label: 'Configuration', detail: 'Team and account settings', to: '/settings' },
    ]

    const routeMatches = routes.filter((entry) =>
      `${entry.label} ${entry.detail}`.toLowerCase().includes(query),
    )
    const sprintMatches = sprints
      .filter((sprint) => `${sprint.name} ${sprint.goal ?? ''}`.toLowerCase().includes(query))
      .slice(0, 3)
      .map((sprint) => ({
        id: `sprint-${sprint.id}`,
        label: sprint.name,
        detail: `Sprint · ${sprint.status}`,
        to: `/sprints/${sprint.id}`,
      }))
    const actionMatches = actionItems
      .filter((item) => `${item.title} ${item.description ?? ''} ${item.sprint?.name ?? ''}`.toLowerCase().includes(query))
      .slice(0, 4)
      .map((item) => ({
        id: `action-${item.id}`,
        label: item.title,
        detail: `Action · ${item.status.replace('_', ' ')}`,
        to: '/actions',
      }))

    return [...routeMatches, ...sprintMatches, ...actionMatches].slice(0, 7)
  }, [actionItems, searchQuery, sprints])

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifs(false)
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearch(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setShowSearch(true)
        searchInputRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleShortcut)
    return () => document.removeEventListener('keydown', handleShortcut)
  }, [])

  async function onLogout() {
    await signOut()
    toast.success('System disconnected')
    navigate('/login')
  }

  function goToSearchResult(to: string) {
    setShowSearch(false)
    setSearchQuery('')
    navigate(to)
  }

  function onSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (searchResults[0]) {
      goToSearchResult(searchResults[0].to)
      return
    }
    if (searchQuery.trim()) {
      navigate('/actions')
      toast(`No exact match for "${searchQuery.trim()}"`)
      setShowSearch(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-20 min-h-20 shrink-0 items-center justify-between gap-4 overflow-visible border-b border-border-base bg-[#09090b]/80 px-4 sm:px-6 backdrop-blur-md">
      
      {/* Top Left: Breadcrumb / System Info */}
      <div className="flex min-w-fit items-center gap-3">
        <div className="hidden md:flex items-center gap-2 text-text-tertiary">
          <span className="text-xs font-mono uppercase tracking-widest text-text-secondary">Workspace</span>
          <span className="text-border-dim">/</span>
          <span className="text-xs font-mono uppercase tracking-widest text-text-primary">
            {isDemoMode ? 'Sandbox' : 'Production'}
          </span>
        </div>
      </div>

      {/* Center: Command Palette Input */}
      <div className="hidden max-w-xl flex-1 items-center md:flex" ref={searchRef}>
        <div className="relative w-full group">
          <form onSubmit={onSearchSubmit}>
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input 
              ref={searchInputRef}
              type="search" 
              value={searchQuery}
              placeholder="Search pages, sprints, actions..." 
              onFocus={() => setShowSearch(true)}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setShowSearch(true)
              }}
              className="w-full bg-surface border border-border-base rounded-md py-2 pl-10 pr-12 text-sm text-text-primary focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent-glow transition-all"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none">
              <kbd className="h-5 px-1.5 flex items-center justify-center rounded border border-border-base bg-surface text-[10px] font-mono text-text-tertiary">
                <Command size={10} />
              </kbd>
              <kbd className="h-5 px-1.5 flex items-center justify-center rounded border border-border-base bg-surface text-[10px] font-mono text-text-tertiary">
                K
              </kbd>
            </div>
          </form>

          {showSearch && searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-sm border border-border-base bg-surface shadow-2xl shadow-black">
              <div className="border-b border-border-dim px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-text-tertiary">
                Search Results
              </div>
              {searchResults.length > 0 ? (
                <div className="max-h-80 overflow-auto p-1">
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      type="button"
                      onClick={() => goToSearchResult(result.to)}
                      className="flex w-full items-center justify-between gap-3 rounded-sm px-3 py-2 text-left hover:bg-surface-hover"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm text-text-primary">{result.label}</span>
                        <span className="block truncate text-[10px] font-mono uppercase tracking-wider text-text-tertiary">{result.detail}</span>
                      </span>
                      <ExternalLink size={13} className="shrink-0 text-text-tertiary" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-5 text-center text-xs text-text-tertiary">No matching workspace records.</div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Top Right: User Controls */}
      <div className="flex min-w-fit items-center justify-end gap-3 sm:gap-4">
        
        {/* Notifications Dropdown */}
        <div className="relative flex items-center" ref={notifRef}>
          <button
            type="button"
            onClick={() => { setShowNotifs(!showNotifs); setShowProfile(false); }}
            aria-label="Open system events"
            className={`relative rounded-md border p-2 transition flex items-center justify-center
              ${showNotifs ? 'bg-surface-hover text-accent border-accent' : 'border-border-base bg-surface text-text-secondary hover:bg-surface-hover hover:text-text-primary hover:border-accent'}`}
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-mono font-bold text-page">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-surface border border-border-base shadow-2xl shadow-black rounded-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b border-border-dim bg-surface-hover/50 px-4 py-2">
                <span className="text-[10px] font-mono tracking-widest text-text-tertiary uppercase">System Events</span>
                <span className="text-[10px] bg-surface-hover text-text-tertiary px-1.5 py-0.5 font-mono uppercase border border-border-dim">{unreadCount} Active</span>
              </div>
              {notificationEvents.length > 0 ? (
                <div className="max-h-80 overflow-auto p-1">
                  {notificationEvents.map((event) => (
                    <button
                      key={event.id}
                      type="button"
                      onClick={() => {
                        setShowNotifs(false)
                        navigate(event.to)
                      }}
                      className="grid w-full gap-1 rounded-sm px-3 py-2 text-left hover:bg-surface-hover"
                    >
                      <span className={`text-[10px] font-mono uppercase tracking-widest ${event.tone}`}>{event.title}</span>
                      <span className="truncate text-xs text-text-secondary">{event.detail}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 flex flex-col items-center justify-center text-center">
                  <Bell size={24} className="text-text-tertiary mb-3 opacity-50" />
                  <p className="text-xs font-mono text-text-secondary uppercase tracking-widest">System Nominal</p>
                  <p className="text-[10px] font-mono text-text-tertiary mt-1">No active alerts</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="h-6 w-px bg-border-base hidden sm:block"></div>
        
        {/* Profile Dropdown */}
        <div className="relative flex items-center" ref={profileRef}>
          <button
            type="button"
            onClick={() => { setShowProfile(!showProfile); setShowNotifs(false); }}
            className={`flex items-center gap-2 rounded-md border p-1 pr-3 transition
              ${showProfile ? 'bg-surface-hover border-accent shadow-[0_0_10px_rgba(255,128,0,0.1)]' : 'border-border-base bg-surface hover:border-accent/50'}`}
          >
            <div className={`flex h-8 w-8 items-center justify-center rounded-sm border bg-accent-muted text-xs font-mono font-medium text-accent transition-colors
              ${showProfile ? 'border-accent' : 'border-accent/30'}`}>
              {initials(profile?.name ?? 'US')}
            </div>
            
            <div className="flex flex-col items-start hidden sm:flex">
              <span className={`text-xs font-medium transition-colors ${showProfile ? 'text-accent' : 'text-text-primary'}`}>
                {profile?.name || 'Operator'}
              </span>
              <span className="text-[9px] uppercase tracking-wider font-mono text-text-tertiary">
                {profile?.role?.replace('_', ' ') || 'Clearance Pending'}
              </span>
            </div>
          </button>

          {showProfile && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-surface border border-border-base shadow-2xl shadow-black rounded-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-3 border-b border-border-dim bg-surface-hover/50">
                <p className="text-sm font-semibold text-text-primary truncate">{profile?.name || '-'}</p>
                <p className="text-[10px] font-mono text-text-tertiary truncate py-0.5">{profile?.email || 'No email associated'}</p>
              </div>
              <div className="p-1">
                <button 
                  onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:bg-surface-hover hover:text-text-primary rounded-sm transition-colors"
                >
                  <SettingsIcon size={14} /> Configuration
                </button>
                <button 
                  onClick={() => { setShowProfile(false); navigate('/settings'); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-text-secondary hover:bg-surface-hover hover:text-text-primary rounded-sm transition-colors"
                >
                  <User size={14} /> Operator Profile
                </button>
              </div>
              <div className="border-t border-border-dim p-1">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-status-danger hover:bg-status-danger/10 rounded-sm transition-colors"
                >
                  <LogOut size={14} /> System Disconnect
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
