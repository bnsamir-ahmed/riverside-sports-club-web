import { useMemo, useState } from 'react'
import { useNavigate, useParams, useLocation } from 'react-router-dom'
import {
  Alert,
  Button,
  Card,
  Collapse,
  Descriptions,
  Empty,
  Progress,
  Skeleton,
  Table,
  Tag,
  Pagination,
} from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import { StatusBadge } from '../../components/statusBadge/StatusBadge.tsx'
import { useErrorToast } from '../../hooks/useErrorToast.ts'
import { useIsMobile } from '../../hooks/useMediaQuery.ts'
import { formatDate, formatNumber } from '../../i18n/format.ts'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import { useMemberDetail } from '../../hooks/useMemberDetail.ts'
import { useMemberSessions } from '../../hooks/useMemberSessions.ts'
import { isNotFoundError } from '../../api/errors.ts'
import type { MemberSession, SessionStatus } from '../../api/types.ts'
import styles from './MemberDetailPage.module.scss'

const SESSIONS_PER_PAGE = 10

export function monthlyProgressPercent(
  sessionsThisMonth: number,
  monthlyGoal: number,
): number {
  if (monthlyGoal <= 0) return 0
  return Math.min(100, Math.round((sessionsThisMonth / monthlyGoal) * 100))
}

function SessionStatusTag({ status }: { status: SessionStatus }) {
  const { t } = useLocale()
  const label =
    status === 'upcoming'
      ? t('detail.session.upcoming')
      : t('detail.session.attended')
  const color = status === 'upcoming' ? 'processing' : 'success'
  return (
    <Tag color={color}>
      <span className={styles.statusMark} aria-hidden="true">
        {status === 'upcoming' ? '○' : '●'}
      </span>{' '}
      {label}
    </Tag>
  )
}

type MembersNavState = {
  membersSearch?: string
}

function MemberDetailPage() {
  const params = useParams()
  const memberId = Number(params.id)
  const navigate = useNavigate()
  const location = useLocation()
  const { tName, locale, t, dir } = useLocale()
  const isMobile = useIsMobile()
  const [sessionsPage, setSessionsPage] = useState(1)

  const membersSearch =
    (location.state as MembersNavState | null)?.membersSearch ?? ''

  const detailQuery = useMemberDetail(memberId)
  const sessionsQuery = useMemberSessions(memberId, {
    page: sessionsPage,
    per_page: SESSIONS_PER_PAGE,
  })

  useErrorToast(
    detailQuery.isError && !isNotFoundError(detailQuery.error),
    detailQuery.errorUpdatedAt,
    t('detail.loadError'),
  )
  useErrorToast(
    sessionsQuery.isError && !isNotFoundError(sessionsQuery.error),
    sessionsQuery.errorUpdatedAt,
    t('detail.sessionsError'),
  )

  const member = detailQuery.data?.data

  const backToMembers = () => {
    navigate({ pathname: '/', search: membersSearch })
  }

  const progressPercent = member
    ? monthlyProgressPercent(member.sessionsThisMonth, member.monthlyGoal)
    : 0

  const sessionColumns: ColumnsType<MemberSession> = useMemo(
    () => [
      {
        title: t('detail.col.date'),
        dataIndex: 'date',
        key: 'date',
        width: 130,
        render: (date: string) => formatDate(date, locale),
      },
      {
        title: t('detail.col.class'),
        key: 'className',
        render: (_, row) => tName(row.className),
      },
      {
        title: t('detail.col.duration'),
        dataIndex: 'durationMinutes',
        key: 'durationMinutes',
        width: 120,
        render: (minutes: number) =>
          t('detail.durationMin', {
            minutes: formatNumber(minutes, locale),
          }),
      },
      {
        title: t('detail.col.coach'),
        dataIndex: 'coach',
        key: 'coach',
        width: 160,
      },
      {
        title: t('detail.col.status'),
        dataIndex: 'status',
        key: 'status',
        width: 140,
        render: (status: SessionStatus) => <SessionStatusTag status={status} />,
      },
    ],
    [locale, t, tName],
  )

  const sessionsPagination: TablePaginationConfig = {
    current: sessionsQuery.data?.meta.page ?? sessionsPage,
    pageSize: sessionsQuery.data?.meta.per_page ?? SESSIONS_PER_PAGE,
    total: sessionsQuery.data?.meta.total ?? 0,
    showSizeChanger: false,
    onChange: (page) => setSessionsPage(page),
  }

  if (!Number.isFinite(memberId) || memberId <= 0) {
    return (
      <Alert
        type="error"
        showIcon
        message={t('detail.notFound')}
        description={t('detail.invalidLink')}
        action={
          <Button type="primary" onClick={backToMembers}>
            {t('detail.back')}
          </Button>
        }
      />
    )
  }

  if (detailQuery.isPending) {
    return (
      <div className={styles.page} aria-busy="true">
        <Skeleton active paragraph={{ rows: 2 }} />
        <Card>
          <Skeleton active paragraph={{ rows: 3 }} />
        </Card>
        <Card>
          <Skeleton active paragraph={{ rows: 4 }} />
        </Card>
      </div>
    )
  }

  if (
    detailQuery.isError ||
    (sessionsQuery.isError && isNotFoundError(sessionsQuery.error))
  ) {
    if (
      isNotFoundError(detailQuery.error) ||
      (sessionsQuery.isError && isNotFoundError(sessionsQuery.error))
    ) {
      return (
        <div className={styles.notFound} role="status">
          <Empty description={t('detail.notFound')} />
          <Button type="primary" onClick={backToMembers}>
            {t('detail.back')}
          </Button>
        </div>
      )
    }

    return (
      <Alert
        type="error"
        showIcon
        message={t('detail.loadError')}
        action={
          <Button type="primary" onClick={backToMembers}>
            {t('detail.back')}
          </Button>
        }
      />
    )
  }

  if (!member) {
    return (
      <div className={styles.notFound} role="status">
        <Empty description={t('detail.notFound')} />
        <Button type="primary" onClick={backToMembers}>
          {t('detail.back')}
        </Button>
      </div>
    )
  }

  const progressLabel = t('detail.progressOf', {
    current: formatNumber(member.sessionsThisMonth, locale),
    goal: formatNumber(member.monthlyGoal, locale),
  })

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <Button type="link" className={styles.back} onClick={backToMembers}>
          <span className={styles.backArrow} aria-hidden="true">
            {dir === 'rtl' ? '→' : '←'}
          </span>{' '}
          {t('detail.back')}
        </Button>
      </div>

      <Card className={styles.headerCard}>
        <div className={styles.headerRow}>
          <div>
            <h2 className={styles.memberName}>{tName(member.name)}</h2>
            <p className={styles.memberNumber}>{member.memberNumber}</p>
          </div>
          <div className={styles.headerMeta}>
            <Tag>
              {member.tier === 'basic'
                ? t('members.tier.basic')
                : member.tier === 'standard'
                  ? t('members.tier.standard')
                  : t('members.tier.premium')}
            </Tag>
            <StatusBadge status={member.status} />
          </div>
        </div>
        <Descriptions
          size="small"
          column={{ xs: 1, md: 2 }}
          items={[
            { key: 'email', label: t('detail.email'), children: member.email },
            {
              key: 'joined',
              label: t('detail.joined'),
              children: formatDate(member.joinedAt, locale),
            },
            {
              key: 'total',
              label: t('detail.totalSessions'),
              children: formatNumber(member.totalSessions, locale),
            },
          ]}
        />
      </Card>

      <Card title={t('detail.monthlyProgress')} className={styles.sectionCard}>
        <p className={styles.progressLabel}>{progressLabel}</p>
        <Progress
          percent={progressPercent}
          status={
            member.monthlyGoal > 0 &&
            member.sessionsThisMonth >= member.monthlyGoal
              ? 'success'
              : 'active'
          }
          aria-label={progressLabel}
        />
        {member.monthlyGoal <= 0 ? (
          <p className={styles.progressNote}>{t('detail.noGoal')}</p>
        ) : null}
      </Card>

      <Collapse
        className={styles.confidential}
        bordered={false}
        defaultActiveKey={[]}
        items={[
          {
            key: 'confidential',
            label: t('detail.confidential'),
            children: (
              <Descriptions
                column={1}
                size="small"
                items={[
                  {
                    key: 'phone',
                    label: t('detail.phone'),
                    children: member.phone,
                  },
                  {
                    key: 'emergencyName',
                    label: t('detail.emergencyContact'),
                    children: member.emergencyContact.name,
                  },
                  {
                    key: 'emergencyPhone',
                    label: t('detail.emergencyPhone'),
                    children: member.emergencyContact.phone,
                  },
                  {
                    key: 'medical',
                    label: t('detail.medicalNotes'),
                    children: member.medicalNotes,
                  },
                ]}
              />
            ),
          },
        ]}
      />

      <Card title={t('detail.sessionsTitle')} className={styles.sectionCard}>
        {sessionsQuery.isError ? (
          <Alert
            type="error"
            showIcon
            message={t('detail.sessionsError')}
            action={
              <Button
                size="small"
                onClick={() => {
                  void sessionsQuery.refetch()
                }}
              >
                {t('common.retry')}
              </Button>
            }
          />
        ) : isMobile ? (
          <div>
            {sessionsQuery.isPending ||
            (sessionsQuery.isFetching && !sessionsQuery.data) ? (
              <div aria-busy="true" className={styles.sessionList}>
                {Array.from({ length: 3 }, (_, index) => (
                  <div key={index} className={styles.sessionCard}>
                    <Skeleton active title={{ width: '50%' }} paragraph={{ rows: 2 }} />
                  </div>
                ))}
              </div>
            ) : (sessionsQuery.data?.data.length ?? 0) === 0 ? (
              <Empty description={t('detail.sessionsEmpty')} />
            ) : (
              <ul className={styles.sessionList}>
                {sessionsQuery.data?.data.map((session) => (
                  <li key={session.id} className={styles.sessionCard}>
                    <div className={styles.sessionHead}>
                      <div>
                        <p className={styles.sessionClass}>
                          {tName(session.className)}
                        </p>
                        <p className={styles.sessionDate}>
                          {formatDate(session.date, locale)}
                        </p>
                      </div>
                      <SessionStatusTag status={session.status} />
                    </div>
                    <dl className={styles.sessionMeta}>
                      <div>
                        <dt>{t('detail.col.duration')}</dt>
                        <dd>
                          {t('detail.durationMin', {
                            minutes: formatNumber(
                              session.durationMinutes,
                              locale,
                            ),
                          })}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('detail.col.coach')}</dt>
                        <dd>{session.coach}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            )}

            {(sessionsQuery.data?.meta.total ?? 0) > 0 ? (
              <Pagination
                className={styles.mobilePagination}
                current={sessionsPagination.current}
                pageSize={sessionsPagination.pageSize}
                total={sessionsPagination.total}
                showSizeChanger={false}
                simple
                onChange={(page) => setSessionsPage(page)}
              />
            ) : null}
          </div>
        ) : (
          <Table<MemberSession>
            rowKey="id"
            size="middle"
            loading={sessionsQuery.isPending || sessionsQuery.isFetching}
            columns={sessionColumns}
            dataSource={sessionsQuery.data?.data ?? []}
            pagination={sessionsPagination}
            locale={{
              emptyText: sessionsQuery.isPending ? (
                ' '
              ) : (
                <Empty description={t('detail.sessionsEmpty')} />
              ),
            }}
            scroll={{ x: true }}
          />
        )}
      </Card>
    </div>
  )
}

export default MemberDetailPage
