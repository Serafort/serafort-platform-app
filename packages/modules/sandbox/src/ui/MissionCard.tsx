import { useTranslation } from 'react-i18next'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import ErrorIcon from '@mui/icons-material/Error'
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked'
import { SANDBOX_NAMESPACE } from '../i18n/resources'
import { MISSION_STEPS, type MissionId, type MissionResult, type StepKey, type StepReport } from '../tour/missions'

export interface MissionProgress {
  running: boolean
  steps: Partial<Record<StepKey, StepReport>>
  result?: MissionResult
}

export interface MissionCardProps {
  id: MissionId
  progress: MissionProgress | undefined
  /** Another mission is running, or this one cannot run in this browser. */
  disabled: boolean
  onRun: (id: MissionId) => void
}

function StepIcon({ status }: { status: StepReport['status'] | undefined }) {
  if (status === 'running') return <CircularProgress size={16} aria-hidden />
  if (status === 'done') return <CheckCircleIcon fontSize='small' color='success' aria-hidden />
  if (status === 'failed') return <ErrorIcon fontSize='small' color='error' aria-hidden />
  return <RadioButtonUncheckedIcon fontSize='small' color='disabled' aria-hidden />
}

export function MissionCard({ id, progress, disabled, onRun }: MissionCardProps) {
  const { t } = useTranslation(SANDBOX_NAMESPACE)
  const finished = progress?.result !== undefined
  const pending = progress?.result?.pendingApproval

  const label = (key: StepKey, report: StepReport | undefined): string => {
    if (!report) return t(`steps.${key}.running`)
    if (report.status === 'failed') {
      return t(`failures.${report.failure?.code ?? 'unexpected'}`)
    }
    if (report.status === 'done' && key === 'apply' && report.values?.staged === 1) {
      return t('steps.apply.staged')
    }
    return t(`steps.${key}.${report.status}`, report.values)
  }

  return (
    <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1.5 }}>
      <Typography variant='subtitle2' component='h3'>
        {t(`missions.${id}.title`)}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 1 }}>
        {t(`missions.${id}.description`)}
      </Typography>

      <Stack component='ol' spacing={0.5} sx={{ listStyle: 'none', m: 0, p: 0, mb: 1 }}>
        {MISSION_STEPS[id].map((key) => {
          const report = progress?.steps[key]
          return (
            <Stack key={key} component='li' direction='row' spacing={1} alignItems='flex-start'>
              <StepIcon status={report?.status} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='caption' sx={{ color: report ? 'text.primary' : 'text.disabled' }}>
                  {label(key, report)}
                </Typography>
                {report?.status === 'failed' && report.failure?.message ? (
                  <Typography variant='caption' display='block' color='text.secondary'>
                    {report.failure.message}
                  </Typography>
                ) : null}
              </Box>
            </Stack>
          )
        })}
      </Stack>

      {pending ? (
        <Alert severity='info' sx={{ mb: 1 }}>
          {t('outcome.pendingApproval')}{' '}
          <Typography component='span' variant='caption' sx={{ fontFamily: 'monospace' }} dir='ltr'>
            {t('outcome.approvalId', { id: pending.approvalId })}
          </Typography>
        </Alert>
      ) : null}

      <Button size='small' variant={finished ? 'outlined' : 'contained'} disabled={disabled} onClick={() => onRun(id)}>
        {progress?.running ? t('widget.running') : finished ? t('widget.rerun') : t('widget.run')}
      </Button>
    </Box>
  )
}
