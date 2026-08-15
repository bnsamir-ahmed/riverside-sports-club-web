import { useEffect, useMemo, useState } from 'react'
import { Input, Pagination, Select, Skeleton, Table } from 'antd'
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table'
import type { SorterResult } from 'antd/es/table/interface'
import { useLocation, useNavigate } from 'react-router-dom'
import { StatusBadge } from '../statusBadge/StatusBadge.tsx'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.ts'
import { useErrorToast } from '../../hooks/useErrorToast.ts'
import { useIsMobile } from '../../hooks/useMediaQuery.ts'
import { useMembersQuery } from '../../hooks/useMembersQuery.ts'
import { useMembersUrlState } from '../../hooks/useMembersUrlState.ts'
import { formatNumber } from '../../i18n/format.ts'
import { useLocale } from '../../i18n/LocaleProvider.tsx'
import type {
  MemberListItem,
  MemberSort,
  MemberStatus,
  MemberTier,
  SortDir,
} from '../../api/types.ts'
import styles from './MembersTable.module.scss'

function sortOrderFor(
  column: MemberSort,
  sort?: MemberSort,
  dir?: SortDir,
): 'ascend' | 'descend' | undefined {
  if (sort !== column) return undefined
  return dir === 'desc' ? 'descend' : 'ascend'
}

function tierLabel(
  tier: MemberTier,
  t: (key:
    | 'members.tier.basic'
    | 'members.tier.standard'
    | 'members.tier.premium') => string,
): string {
  if (tier === 'basic') return t('members.tier.basic')
  if (tier === 'standard') return t('members.tier.standard')
  return t('members.tier.premium')
}

export function MembersTable() {
  const navigate = useNavigate()
  const location = useLocation()
  const { tName, t, locale } = useLocale()
  const isMobile = useIsMobile()
  const { state, queryParams, patchUrl } = useMembersUrlState()
  const [searchInput, setSearchInput] = useState(state.search)
  const debouncedSearch = useDebouncedValue(searchInput, 400)

  const tierOptions = useMemo(
    () => [
      { value: 'basic' as const, label: t('members.tier.basic') },
      { value: 'standard' as const, label: t('members.tier.standard') },
      { value: 'premium' as const, label: t('members.tier.premium') },
    ],
    [t],
  )

  const statusOptions = useMemo(
    () => [
      { value: 'active' as const, label: t('members.status.active') },
      { value: 'paused' as const, label: t('members.status.paused') },
      { value: 'expired' as const, label: t('members.status.expired') },
    ],
    [t],
  )

  useEffect(() => {
    setSearchInput(state.search)
  }, [state.search])

  useEffect(() => {
    const next = debouncedSearch.trim()
    if (next === state.search) return
    patchUrl({ search: next }, true)
  }, [debouncedSearch, state.search, patchUrl])

  const { data, isPending, isFetching, isError, refetch, errorUpdatedAt } =
    useMembersQuery(queryParams)

  useErrorToast(isError, errorUpdatedAt, t('members.loadError'))

  const columns: ColumnsType<MemberListItem> = [
    {
      title: t('members.column.member'),
      key: 'name',
      sorter: true,
      sortOrder: sortOrderFor('name', state.sort, state.dir),
      render: (_, record) => (
        <div className={styles.memberCell}>
          <span className={styles.memberName}>{tName(record.name)}</span>
          <span className={styles.memberMeta}>{record.memberNumber}</span>
        </div>
      ),
    },
    {
      title: t('members.column.tier'),
      dataIndex: 'tier',
      key: 'tier',
      width: 120,
      render: (tier: MemberTier) => (
        <span className={styles.tier}>{tierLabel(tier, t)}</span>
      ),
    },
    {
      title: t('members.column.status'),
      dataIndex: 'status',
      key: 'status',
      width: 140,
      render: (status: MemberStatus) => <StatusBadge status={status} />,
    },
    {
      title: t('members.column.sessionsMonth'),
      key: 'sessionsThisMonth',
      width: 180,
      sorter: true,
      sortOrder: sortOrderFor('sessionsThisMonth', state.sort, state.dir),
      render: (_, record) => (
        <span className={styles.numeric}>
          {formatNumber(record.sessionsThisMonth, locale)} /{' '}
          {formatNumber(record.monthlyGoal, locale)}
        </span>
      ),
    },
    {
      title: t('members.column.totalSessions'),
      dataIndex: 'totalSessions',
      key: 'totalSessions',
      width: 140,
      align: 'end',
      sorter: true,
      sortOrder: sortOrderFor('totalSessions', state.sort, state.dir),
      render: (total: number) => (
        <span className={styles.numeric}>{formatNumber(total, locale)}</span>
      ),
    },
  ]

  const pagination: TablePaginationConfig = {
    current: data?.meta.page ?? state.page,
    pageSize: data?.meta.per_page ?? state.per_page,
    total: data?.meta.total ?? 0,
    showSizeChanger: false,
    showTotal: (total, range) =>
      t('members.range', {
        from: formatNumber(range[0], locale),
        to: formatNumber(range[1], locale),
        total: formatNumber(total, locale),
      }),
  }

  function onTableChange(
    nextPagination: TablePaginationConfig,
    _filters: Record<string, unknown>,
    sorter: SorterResult<MemberListItem> | SorterResult<MemberListItem>[],
  ) {
    const active = Array.isArray(sorter) ? sorter[0] : sorter
    const sortKey = active?.field ?? active?.columnKey
    const sortable =
      sortKey === 'name' ||
      sortKey === 'sessionsThisMonth' ||
      sortKey === 'totalSessions'
        ? (sortKey as MemberSort)
        : undefined

    const dir: SortDir | undefined =
      active?.order === 'descend'
        ? 'desc'
        : active?.order === 'ascend'
          ? 'asc'
          : undefined

    const page = nextPagination.current ?? state.page
    const pageChanged = page !== state.page

    if (sortable && dir) {
      const sortChanged = sortable !== state.sort || dir !== state.dir
      patchUrl(
        {
          sort: sortable,
          dir,
          page: sortChanged ? 1 : page,
        },
        false,
      )
      return
    }

    if (!active?.order && state.sort) {
      patchUrl({ sort: undefined, dir: undefined, page: pageChanged ? page : 1 })
      return
    }

    if (pageChanged) {
      patchUrl({ page })
    }
  }

  const sortValue =
    state.sort && state.dir ? `${state.sort}:${state.dir}` : undefined

  const sortOptions = [
    { value: 'name:asc', label: t('members.sort.nameAsc') },
    { value: 'name:desc', label: t('members.sort.nameDesc') },
    {
      value: 'sessionsThisMonth:asc',
      label: t('members.sort.sessionsAsc'),
    },
    {
      value: 'sessionsThisMonth:desc',
      label: t('members.sort.sessionsDesc'),
    },
    { value: 'totalSessions:asc', label: t('members.sort.totalAsc') },
    { value: 'totalSessions:desc', label: t('members.sort.totalDesc') },
  ]

  function openMember(id: number) {
    navigate(`/members/${id}`, {
      state: { membersSearch: location.search },
    })
  }

  function onMobileSortChange(value: string | undefined) {
    if (!value) {
      patchUrl({ sort: undefined, dir: undefined }, true)
      return
    }

    const [sort, dir] = value.split(':') as [MemberSort, SortDir]
    patchUrl({ sort, dir }, true)
  }

  const members = data?.data ?? []
  const paginationCurrent = data?.meta.page ?? state.page
  const paginationPageSize = data?.meta.per_page ?? state.per_page
  const paginationTotal = data?.meta.total ?? 0

  return (
    <section className={styles.panel} aria-label={t('members.aria')}>
      <div className={styles.toolbar}>
        {isMobile ? (
          <>
            <input
              className={styles.nativeInput}
              type="search"
              name="member-search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder={t('members.searchPlaceholder')}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label={t('members.searchAria')}
            />

            <div className={styles.filters}>
              <label className={styles.selectWrap}>
                <span className={styles.srOnly}>{t('members.filterTier')}</span>
                <select
                  className={styles.nativeSelect}
                  value={state.tier ?? ''}
                  aria-label={t('members.filterTier')}
                  onChange={(event) =>
                    patchUrl(
                      {
                        tier: (event.target.value || undefined) as
                          | MemberTier
                          | undefined,
                      },
                      true,
                    )
                  }
                >
                  <option value="">{t('members.tier')}</option>
                  {tierOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.selectWrap}>
                <span className={styles.srOnly}>{t('members.filterStatus')}</span>
                <select
                  className={styles.nativeSelect}
                  value={state.status ?? ''}
                  aria-label={t('members.filterStatus')}
                  onChange={(event) =>
                    patchUrl(
                      {
                        status: (event.target.value || undefined) as
                          | MemberStatus
                          | undefined,
                      },
                      true,
                    )
                  }
                >
                  <option value="">{t('members.status')}</option>
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className={styles.selectWrap}>
              <span className={styles.srOnly}>{t('members.sort')}</span>
              <select
                className={styles.nativeSelect}
                value={sortValue ?? ''}
                aria-label={t('members.sort')}
                onChange={(event) =>
                  onMobileSortChange(event.target.value || undefined)
                }
              >
                <option value="">{t('members.sort')}</option>
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <>
            <Input
              className={styles.search}
              allowClear
              placeholder={t('members.searchPlaceholder')}
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label={t('members.searchAria')}
            />

            <div className={styles.filters}>
              <Select
                allowClear
                className={styles.filter}
                placeholder={t('members.tier')}
                value={state.tier}
                options={tierOptions}
                onChange={(tier: MemberTier | undefined) =>
                  patchUrl({ tier }, true)
                }
                aria-label={t('members.filterTier')}
              />
              <Select
                allowClear
                className={styles.filter}
                placeholder={t('members.status')}
                value={state.status}
                options={statusOptions}
                onChange={(status: MemberStatus | undefined) =>
                  patchUrl({ status }, true)
                }
                aria-label={t('members.filterStatus')}
              />
            </div>
          </>
        )}
      </div>

      {isError ? (
        <div className={styles.error} role="alert">
          <p>{t('members.loadError')}</p>
          <button
            type="button"
            className={styles.retry}
            onClick={() => {
              void refetch()
            }}
          >
            {t('members.retry')}
          </button>
        </div>
      ) : isMobile ? (
        <div className={styles.mobileList}>
          {isPending || (isFetching && members.length === 0) ? (
            <div aria-busy="true" className={styles.cardList}>
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className={styles.cardSkeleton}>
                  <Skeleton active title={{ width: '55%' }} paragraph={{ rows: 2 }} />
                </div>
              ))}
            </div>
          ) : members.length === 0 ? (
            <p className={styles.empty}>{t('members.empty')}</p>
          ) : (
            <ul className={styles.cardList}>
              {members.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    className={styles.memberCard}
                    onClick={() => openMember(record.id)}
                  >
                    <div className={styles.cardHead}>
                      <div className={styles.memberCell}>
                        <span className={styles.memberName}>
                          {tName(record.name)}
                        </span>
                        <span className={styles.memberMeta}>
                          {record.memberNumber}
                        </span>
                      </div>
                      <StatusBadge status={record.status} />
                    </div>
                    <dl className={styles.cardStats}>
                      <div>
                        <dt>{t('members.column.tier')}</dt>
                        <dd>{tierLabel(record.tier, t)}</dd>
                      </div>
                      <div>
                        <dt>{t('members.column.sessionsMonth')}</dt>
                        <dd className={styles.numeric}>
                          {formatNumber(record.sessionsThisMonth, locale)} /{' '}
                          {formatNumber(record.monthlyGoal, locale)}
                        </dd>
                      </div>
                      <div>
                        <dt>{t('members.column.totalSessions')}</dt>
                        <dd className={styles.numeric}>
                          {formatNumber(record.totalSessions, locale)}
                        </dd>
                      </div>
                    </dl>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {paginationTotal > 0 ? (
            <Pagination
              className={styles.mobilePagination}
              current={paginationCurrent}
              pageSize={paginationPageSize}
              total={paginationTotal}
              showSizeChanger={false}
              simple
              showTotal={(total, range) =>
                t('members.range', {
                  from: formatNumber(range[0], locale),
                  to: formatNumber(range[1], locale),
                  total: formatNumber(total, locale),
                })
              }
              onChange={(page) => patchUrl({ page })}
            />
          ) : null}
        </div>
      ) : (
        <Table<MemberListItem>
          className={styles.table}
          columns={columns}
          dataSource={members}
          rowKey="id"
          size="middle"
          loading={isPending || isFetching}
          pagination={pagination}
          scroll={{ x: true }}
          locale={{
            emptyText: isPending ? ' ' : t('members.empty'),
          }}
          onChange={onTableChange}
          onRow={(record) => ({
            onClick: () => openMember(record.id),
            className: styles.clickableRow,
          })}
        />
      )}
    </section>
  )
}
