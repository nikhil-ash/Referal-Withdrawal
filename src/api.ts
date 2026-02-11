import { API_BASE_URL, API_KEY } from './config'

// Mock data inlined to reduce file count
let MOCK_REFERRALS: ReferralTransaction[] = [
  {
    id: 'ID-2026-001',
    userName: 'Sarah Johnson',
    userId: 'USR-4521',
    referralCode: 'SARAH2026',
    referredUser: 'John Smith',
    rewardAmountInr: 4200,
    earnedDate: '2026-02-08',
    status: 'Completed',
  },
  {
    id: 'ID-2026-002',
    userName: 'Michael Chen',
    userId: 'USR-8932',
    referralCode: 'MIKE50',
    referredUser: 'Lisa Anderson',
    rewardAmountInr: 6300,
    earnedDate: '2026-02-07',
    status: 'Completed',
  },
  {
    id: 'ID-2026-003',
    userName: 'Emily Rodriguez',
    userId: 'USR-2156',
    referralCode: 'EMILY100',
    referredUser: 'David Lee',
    rewardAmountInr: 8400,
    earnedDate: '2026-02-07',
    status: 'Completed',
  },
  {
    id: 'ID-2026-004',
    userName: 'David Park',
    userId: 'USR-7823',
    referralCode: 'DAVIDP',
    referredUser: 'Maria Garcia',
    rewardAmountInr: 4200,
    earnedDate: '2026-02-06',
    status: 'Pending',
  },
  {
    id: 'ID-2026-005',
    userName: 'Jessica Williams',
    userId: 'USR-1421',
    referralCode: 'JESS2026',
    referredUser: 'Robert Brown',
    rewardAmountInr: 5040,
    earnedDate: '2026-02-06',
    status: 'Completed',
  },
  {
    id: 'ID-2026-006',
    userName: 'Alex Turner',
    userId: 'USR-9012',
    referralCode: 'ALEX99',
    referredUser: 'Emma Wilson',
    rewardAmountInr: 7140,
    earnedDate: '2026-02-05',
    status: 'Completed',
  },
]

let MOCK_WITHDRAWALS: WithdrawalRequest[] = [
  {
    requestId: 'WD-2026-001',
    userName: 'Sarah Johnson',
    userId: 'USR-4521',
    walletBalanceInr: 204500,
    requestedAmountInr: 42000,
    paymentMethod: 'Bank Transfer',
    requestDate: '2026-02-08',
    status: 'Pending',
  },
  {
    requestId: 'WD-2026-002',
    userName: 'Michael Chen',
    userId: 'USR-8932',
    walletBalanceInr: 158000,
    requestedAmountInr: 63000,
    paymentMethod: 'UPI',
    requestDate: '2026-02-07',
    status: 'Pending',
  },
  {
    requestId: 'WD-2026-003',
    userName: 'Emily Rodriguez',
    userId: 'USR-2156',
    walletBalanceInr: 256000,
    requestedAmountInr: 100000,
    paymentMethod: 'Bank Transfer',
    requestDate: '2026-02-06',
    status: 'Approved',
  },
  {
    requestId: 'WD-2026-004',
    userName: 'David Park',
    userId: 'USR-7823',
    walletBalanceInr: 82000,
    requestedAmountInr: 25000,
    paymentMethod: 'UPI',
    requestDate: '2026-02-05',
    status: 'Rejected',
  },
]

let MOCK_AUDIT: AuditEntry[] = [
  {
    transactionId: 'WD-2026-003',
    userName: 'Emily Rodriguez',
    actionTaken: 'Withdrawal Approved',
    adminName: 'Admin User',
    timestamp: '2026-02-06T14:32:15Z',
    paymentStatus: 'Processing',
  },
  {
    transactionId: 'WD-2026-004',
    userName: 'David Park',
    actionTaken: 'Withdrawal Rejected',
    adminName: 'Admin User',
    timestamp: '2026-02-05T11:18:43Z',
    paymentStatus: 'Cancelled',
  },
]

export type ReferralStatus = 'Completed' | 'Pending'
export type WithdrawalStatus = 'Pending' | 'Approved' | 'Rejected'
export type PaymentStatus = 'Processing' | 'Cancelled' | 'Completed' | 'Failed'

export interface ReferralTransaction {
  id: string
  userName: string
  userId: string
  referralCode: string
  referredUser: string
  rewardAmountInr: number
  earnedDate: string
  status: ReferralStatus
}

export interface WithdrawalRequest {
  requestId: string
  userName: string
  userId: string
  walletBalanceInr: number
  requestedAmountInr: number
  paymentMethod: string
  requestDate: string
  status: WithdrawalStatus
}

export interface AuditEntry {
  transactionId: string
  userName: string
  actionTaken: string
  adminName: string
  timestamp: string
  paymentStatus: PaymentStatus
}

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${API_KEY}`,
}

export const fetchReferrals = async (): Promise<ReferralTransaction[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/referrals`, { headers })
    if (!response.ok) throw new Error('Failed to fetch referrals')
    return response.json()
  } catch (error) {
    console.warn('Backend not available, using mock data for referrals:', error)
    return MOCK_REFERRALS
  }
}

export const fetchWithdrawals = async (): Promise<WithdrawalRequest[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/withdrawals`, { headers })
    if (!response.ok) throw new Error('Failed to fetch withdrawals')
    return response.json()
  } catch (error) {
    console.warn('Backend not available, using mock data for withdrawals:', error)
    return [...MOCK_WITHDRAWALS]
  }
}

export const fetchAudit = async (): Promise<AuditEntry[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/audit`, { headers })
    if (!response.ok) throw new Error('Failed to fetch audit')
    return response.json()
  } catch (error) {
    console.warn('Backend not available, using mock data for audit:', error)
    return [...MOCK_AUDIT]
  }
}

export const approveWithdrawal = async (requestId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/withdrawals/${requestId}/approve`, {
      method: 'POST',
      headers,
    })
    if (!response.ok) throw new Error('Failed to approve withdrawal')
  } catch (error) {
    console.warn('Backend not available, simulating approval:', error)
    // In mock mode, update element immutably to change status
    const index = MOCK_WITHDRAWALS.findIndex(w => w.requestId === requestId)
    if (index !== -1) {
      MOCK_WITHDRAWALS[index] = { ...MOCK_WITHDRAWALS[index], status: 'Approved' }
      const withdrawal = MOCK_WITHDRAWALS[index]
      MOCK_AUDIT.unshift({
        transactionId: requestId,
        userName: withdrawal.userName,
        actionTaken: 'Withdrawal Approved',
        adminName: 'Admin User',
        timestamp: new Date().toISOString(),
        paymentStatus: 'Completed',
      })
    }
  }
}

export const rejectWithdrawal = async (requestId: string): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/withdrawals/${requestId}/reject`, {
      method: 'POST',
      headers,
    })
    if (!response.ok) throw new Error('Failed to reject withdrawal')
  } catch (error) {
    console.warn('Backend not available, simulating rejection:', error)
    // In mock mode, update element immutably to change status
    const index = MOCK_WITHDRAWALS.findIndex(w => w.requestId === requestId)
    if (index !== -1) {
      MOCK_WITHDRAWALS[index] = { ...MOCK_WITHDRAWALS[index], status: 'Rejected' }
      const withdrawal = MOCK_WITHDRAWALS[index]
      MOCK_AUDIT.unshift({
        transactionId: requestId,
        userName: withdrawal.userName,
        actionTaken: 'Withdrawal Rejected',
        adminName: 'Admin User',
        timestamp: new Date().toISOString(),
        paymentStatus: 'Cancelled',
      })
    }
  }
}
