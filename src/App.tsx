import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { fetchReferrals, fetchWithdrawals, fetchAudit, approveWithdrawal, rejectWithdrawal } from './api'
import type { ReferralTransaction, WithdrawalRequest, AuditEntry, WithdrawalStatus } from './api'

const formatCurrencyINR = (value: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (iso: string) =>
  new Date(iso).toISOString().slice(0, 10)

const formatDateTime = (iso: string) => {
  const d = new Date(iso)
  const date = d.toISOString().slice(0, 10)
  const time = d.toTimeString().slice(0, 8)
  return `${date} ${time}`
}



function App() {
  const [referrals, setReferrals] = useState<ReferralTransaction[]>([])
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([])
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([])

  // Date range filter state for Referral transactions
  const [dateRangeOpen, setDateRangeOpen] = useState(false)
  const [dateFrom, setDateFrom] = useState<string>('')
  const [dateTo, setDateTo] = useState<string>('')

  useEffect(() => {
    const loadData = async () => {
      try {
        const [refs, withs, audits] = await Promise.all([
          fetchReferrals(),
          fetchWithdrawals(),
          fetchAudit(),
        ])
        setReferrals(refs)
        setWithdrawals(withs)
        setAuditEntries(audits)
      } catch (error) {
        console.error('Failed to load data:', error)
      }
    }
    loadData()
  }, [])

  const totalReferralEarnings = useMemo(
    () =>
      referrals.reduce(
        (sum, item) => sum + item.rewardAmountInr,
        0,
      ),
    [referrals],
  )

  const totalWithdrawalsProcessed = useMemo(
    () =>
      auditEntries.filter(
        (entry) => entry.paymentStatus === 'Completed',
      ).length,
    [auditEntries],
  )

  const pendingWithdrawals = useMemo(
    () => withdrawals.filter((w) => w.status === 'Pending').length,
    [withdrawals],
  )

  const totalActiveReferrers = useMemo(
    () => new Set(referrals.map((r) => r.userId)).size,
    [referrals],
  )

  // Filter referrals based on selected date range (earnedDate)
  const filteredReferrals = useMemo(() => {
    if (!dateFrom && !dateTo) return referrals
    const from = dateFrom ? new Date(dateFrom) : null
    const to = dateTo ? new Date(dateTo) : null
    return referrals.filter((r) => {
      const d = new Date(r.earnedDate)
      if (from && d < from) return false
      if (to) {
        const toEnd = new Date(to)
        toEnd.setHours(23, 59, 59, 999)
        if (d > toEnd) return false
      }
      return true
    })
  }, [referrals, dateFrom, dateTo])

  const handleDecision = async (requestId: string, next: WithdrawalStatus) => {
    try {
      if (next === 'Approved') {
        await approveWithdrawal(requestId)
      } else {
        await rejectWithdrawal(requestId)
      }
      // Refresh data after action
      const [withs, audits] = await Promise.all([
        fetchWithdrawals(),
        fetchAudit(),
      ])
      setWithdrawals(withs)
      setAuditEntries(audits)
    } catch (error) {
      console.error('Failed to process withdrawal:', error)
    }
  }

  return (
    <div className="app">
      <div className="app-header-bar">
        <div className="app-inner app-inner-header">
          <header className="app-header">
            <div>
              <div className="app-header-title">
                Referral &amp; Withdrawal Management
              </div>
              <div className="app-header-subtitle">
                Track referral rewards, withdrawal requests, and payment status
                in real time.
              </div>
            </div>

            {/* <div className="app-header-right">
              <div className="app-header-notify">🔔</div>
              <div className="admin-meta">
                <span className="admin-name">Admin User</span>
                <span className="admin-email">admin@fintech.com</span>
              </div>
              <div className="admin-avatar">AU</div>
            </div> */}
          </header>
        </div>
      </div>

      <div className="app-inner app-inner-body">
        <section className="metrics-grid">
          <article className="metric-card">
            <div>
              <div className="metric-label">Total Referral Earnings</div>
              <div className="metric-value">
                {formatCurrencyINR(totalReferralEarnings)}
              </div>
              <div className="metric-meta">Across all referrers in INR</div>
            </div>
            <div className="metric-icon-pill metric-icon-blue">$</div>
          </article>

          <article className="metric-card">
            <div>
              <div className="metric-label">Total Withdrawals Processed</div>
              <div className="metric-value">
                {totalWithdrawalsProcessed}
              </div>
              <div className="metric-meta">Total withdrawals processed</div>
            </div>
            <div className="metric-icon-pill metric-icon-green">↗</div>
          </article>

          <article className="metric-card">
            <div>
              <div className="metric-label">Pending Withdrawal Requests</div>
              <div className="metric-value">{pendingWithdrawals}</div>
              <div className="metric-meta">Awaiting admin review</div>
            </div>
            <div className="metric-icon-pill metric-icon-orange">⏱</div>
          </article>

          <article className="metric-card">
            <div>
              <div className="metric-label">Total Active Referrers</div>
              <div className="metric-value">
                {totalActiveReferrers.toLocaleString('en-IN')}
              </div>
              <div className="metric-meta">Total active referrers</div>
            </div>
            <div className="metric-icon-pill metric-icon-purple">👤</div>
          </article>
        </section>

        <section className="card">
          <header className="card-header">
            <div>
              <div className="card-title">Referral Transactions</div>
            </div>
          </header>

          <div className="card-subheader">
            <input
              className="search-input"
              placeholder="Search by user or referral code..."
            />

            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={() => setDateRangeOpen((v) => !v)}
              >
                Date Range
              </button>

              {dateRangeOpen && (
                <div className="date-range-popover" style={{ position: 'absolute', right: 0, top: '40px', background: '#fff', border: '1px solid var(--border-soft)', borderRadius: 8, padding: 12, boxShadow: '0 6px 18px rgba(15,23,42,0.06)' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <label className="muted" style={{ fontSize: 12 }}>
                        From
                      </label>
                      <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <label className="muted" style={{ fontSize: 12 }}>
                        To
                      </label>
                      <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 10, justifyContent: 'flex-end' }}>
                    <button className="btn" onClick={() => setDateRangeOpen(false)}>
                      Apply
                    </button>
                    <button className="btn btn-ghost" onClick={() => { setDateFrom(''); setDateTo(''); setDateRangeOpen(false) }}>
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>USER NAME / ID</th>
                  <th>REFERRAL CODE</th>
                  <th>REFERRED USER</th>
                  <th>REWARD AMOUNT</th>
                  <th>EARNED DATE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredReferrals.map((referral) => (
                  <tr key={referral.id}>
                    <td>
                      <div className="user-cell">
                        <span className="user-name">
                          {referral.userName}
                        </span>
                        <span className="user-id">
                          {referral.userId}
                        </span>
                      </div>
                    </td>
                    <td className="muted">{referral.referralCode}</td>
                    <td className="muted">{referral.referredUser}</td>
                    <td className="amount-cell">
                      {formatCurrencyINR(referral.rewardAmountInr)}
                    </td>
                    <td className="muted">
                      {formatDate(referral.earnedDate)}
                    </td>
                    <td>
                      <span
                        className={
                          referral.status === 'Completed'
                            ? 'status-pill status-completed'
                            : 'status-pill status-pending'
                        }
                      >
                        {referral.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-row">
            <span>
              Showing 1 to {referrals.length} of {referrals.length} transactions
            </span>
            <div className="pagination">
              <span className="page-pill">{'<'}</span>
              <span className="page-pill page-pill-active">1</span>
              <span className="page-pill">2</span>
              <span className="page-pill">{'>'}</span>
            </div>
          </div>
        </section>

        <section className="card">
          <header className="card-header">
            <div>
              <div className="card-title">Withdrawal Requests</div>
            </div>
          </header>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>REQUEST ID</th>
                  <th>USER NAME</th>
                  <th>WALLET BALANCE</th>
                  <th>REQUESTED AMOUNT</th>
                  <th>PAYMENT METHOD</th>
                  <th>REQUEST DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {withdrawals.map((request) => (
                  <tr key={request.requestId}>
                    <td className="muted">{request.requestId}</td>
                    <td>
                      <div className="user-cell">
                        <span className="user-name">
                          {request.userName}
                        </span>
                        <span className="user-id">
                          {request.userId}
                        </span>
                      </div>
                    </td>
                    <td className="amount-cell">
                      {formatCurrencyINR(request.walletBalanceInr)}
                    </td>
                    <td className="amount-cell">
                      {formatCurrencyINR(request.requestedAmountInr)}
                    </td>
                    <td className="muted">{request.paymentMethod}</td>
                    <td className="muted">
                      {formatDate(request.requestDate)}
                    </td>
                    <td>
                      <span
                        className={
                          request.status === 'Pending'
                            ? 'status-pill status-pending'
                            : request.status === 'Approved'
                              ? 'status-pill status-approved'
                              : 'status-pill status-rejected'
                        }
                      >
                        {request.status}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className={
                            request.status === 'Pending'
                              ? 'action-icon action-approve'
                              : 'action-icon action-approve disabled'
                          }
                          type="button"
                          aria-label="Approve"
                          disabled={request.status !== 'Pending'}
                          onClick={() =>
                            request.status === 'Pending' &&
                            handleDecision(request.requestId, 'Approved')
                          }
                        >
                          ✓
                        </button>
                        <button
                          className={
                            request.status === 'Pending'
                              ? 'action-icon action-reject'
                              : 'action-icon action-reject disabled'
                          }
                          type="button"
                          aria-label="Reject"
                          disabled={request.status !== 'Pending'}
                          onClick={() =>
                            request.status === 'Pending' &&
                            handleDecision(request.requestId, 'Rejected')
                          }
                        >
                          ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card">
          <header className="card-header">
            <div>
              <div className="card-title">Audit &amp; Payment Tracking</div>
            </div>
          </header>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>TRANSACTION ID</th>
                  <th>USER</th>
                  <th>ACTION TAKEN</th>
                  <th>ADMIN NAME</th>
                  <th>TIMESTAMP</th>
                  <th>PAYMENT STATUS</th>
                </tr>
              </thead>
              <tbody>
                {auditEntries.map((entry) => (
                  <tr key={`${entry.transactionId}-${entry.timestamp}`}>
                    <td className="muted">{entry.transactionId}</td>
                    <td className="muted">{entry.userName}</td>
                    <td className="muted">{entry.actionTaken}</td>
                    <td className="muted">{entry.adminName}</td>
                    <td className="muted">
                      {formatDateTime(entry.timestamp)}
                    </td>
                    <td>
                      <span
                        className={
                          entry.paymentStatus === 'Processing'
                            ? 'status-pill status-processing'
                            : entry.paymentStatus === 'Cancelled'
                              ? 'status-pill status-cancelled'
                              : entry.paymentStatus === 'Completed'
                                ? 'status-pill status-completed'
                                : 'status-pill status-failed'
                        }
                      >
                        {entry.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}

export default App
