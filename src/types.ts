/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VerificationState {
  identity: 'pending' | 'verified' | 'discrepancy' | 'failed';
  liveness: 'pending' | 'verified' | 'failed';
  income: 'pending' | 'verified' | 'discrepancy' | 'failed';
}

export interface AgentMessage {
  role: 'agent' | 'user';
  content: string;
  timestamp: Date;
  node?: 'verification' | 'reasoning' | 'compliance';
}

export type OnboardingStatus = 'idle' | 'calling' | 'active' | 'analyzing' | 'completed' | 'rejected';
