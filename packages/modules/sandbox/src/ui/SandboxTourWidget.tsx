import { useCallback, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Collapse from '@mui/material/Collapse'
import Fab from '@mui/material/Fab'
import IconButton from '@mui/material/IconButton'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import CloseIcon from '@mui/icons-material/Close'
import ExploreIcon from '@mui/icons-material/Explore'
import { SANDBOX_NAMESPACE } from '../i18n/resources'
import { useSandboxStore } from '../store/sandboxStore'
import {
  MISSION_IDS,
  defaultMissionDeps,
  runMission,
  type MissionDeps,
  type MissionId,
  type StepReport,
} from '../tour/missions'
import { MissionCard, type MissionProgress } from './MissionCard'
import { SandboxTerminalPanel } from './SandboxTerminalPanel'

/**
 * The app keeps a speed dial in the bottom-end corner (about 60px wide, its actions open upwards), so the widget
 * stays out of that column at every width rather than hiding the actions when they open.
 */
const SPEED_DIAL_CLEARANCE = 96
/** Room the banner takes under the navbar on narrow screens (see SandboxBanner), kept off the widget. */
const BANNER_CLEARANCE = 180

const widgetPosition = { bottom: 16, insetInlineEnd: SPEED_DIAL_CLEARANCE } as const

/** The missions that sign gateway calls with the in-browser agent key; the ISPM one uses the visitor's session. */
const NEEDS_BROWSER_AGENT: Record<MissionId, boolean> = {
  blastRadius: true,
  shadowAi: false,
  agentIdentity: true,
}

export interface SandboxTourWidgetProps {
  /** Replaces the real gateway and API calls; the component tests inject theirs. */
  deps?: MissionDeps
  /** Start expanded. The tour is the point of the page, so it is. */
  defaultOpen?: boolean
}

/**
 * The guided tour: three one-click missions that drive the demo agent the way Claude Code would, and a tab
 * to drive the same agent from the visitor's own terminal. Collapsible, bottom-right.
 */
export function SandboxTourWidget({ deps = defaultMissionDeps, defaultOpen = true }: SandboxTourWidgetProps) {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const canSignInBrowser = useSandboxStore((s) => s.canSignInBrowser)
  const [open, setOpen] = useState(defaultOpen)
  const [tab, setTab] = useState<'missions' | 'terminal'>('missions')
  const [progress, setProgress] = useState<Partial<Record<MissionId, MissionProgress>>>({})
  // One mission at a time: they share one agent token and its rate limit.
  const busy = useRef(false)
  const [running, setRunning] = useState<MissionId | null>(null)

  const run = useCallback(
    async (id: MissionId) => {
      if (busy.current) return
      busy.current = true
      setRunning(id)
      setProgress((all) => ({ ...all, [id]: { running: true, steps: {} } }))
      const onStep = (report: StepReport) =>
        setProgress((all) => {
          const current = all[id] ?? { running: true, steps: {} }
          return { ...all, [id]: { ...current, steps: { ...current.steps, [report.key]: report } } }
        })
      try {
        const result = await runMission(id, onStep, deps)
        setProgress((all) => ({ ...all, [id]: { ...(all[id] ?? { steps: {} }), running: false, result } }))
      } finally {
        busy.current = false
        setRunning(null)
      }
    },
    [deps]
  )

  if (!open) {
    return (
      <Fab
        color='primary'
        size='medium'
        aria-label={t('widget.open')}
        onClick={() => setOpen(true)}
        sx={{ position: 'fixed', ...widgetPosition, zIndex: (theme) => theme.zIndex.snackbar }}
      >
        <ExploreIcon />
      </Fab>
    )
  }

  return (
    <Paper
      elevation={8}
      component='aside'
      aria-label={t('widget.title')}
      sx={{
        position: 'fixed',
        ...widgetPosition,
        zIndex: (theme) => theme.zIndex.snackbar,
        width: `min(400px, calc(100vw - ${SPEED_DIAL_CLEARANCE + 16}px))`,
        minWidth: 260,
        maxHeight: { xs: `calc(100vh - ${16 + BANNER_CLEARANCE}px)`, md: 'calc(100vh - 96px)' },
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <Stack direction='row' alignItems='center' sx={{ px: 1.5, pt: 1 }}>
        <Typography variant='subtitle1' component='h2' sx={{ flex: 1 }}>
          {t('widget.title')}
        </Typography>
        <IconButton size='small' aria-label={t('widget.collapse')} onClick={() => setOpen(false)}>
          <CloseIcon fontSize='small' />
        </IconButton>
      </Stack>

      <Tabs value={tab} onChange={(_event, value) => setTab(value)} variant='fullWidth' sx={{ minHeight: 40 }}>
        <Tab value='missions' label={t('widget.tabs.missions')} sx={{ minHeight: 40 }} />
        <Tab value='terminal' label={t('widget.tabs.terminal')} sx={{ minHeight: 40 }} />
      </Tabs>

      <Stack spacing={1.5} sx={{ p: 1.5, overflowY: 'auto' }}>
        <Collapse in={tab === 'missions'} unmountOnExit>
          <Stack spacing={1.5}>
            {canSignInBrowser === false ? <Alert severity='info'>{t('widget.cliOnly')}</Alert> : null}
            {MISSION_IDS.map((id) => (
              <MissionCard
                key={id}
                id={id}
                progress={progress[id]}
                disabled={running !== null || (canSignInBrowser === false && NEEDS_BROWSER_AGENT[id])}
                onRun={run}
              />
            ))}
          </Stack>
        </Collapse>
        <Collapse in={tab === 'terminal'} unmountOnExit>
          <SandboxTerminalPanel />
        </Collapse>
      </Stack>
    </Paper>
  )
}
