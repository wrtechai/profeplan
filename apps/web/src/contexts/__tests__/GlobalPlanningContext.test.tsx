import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act } from 'react-dom/test-utils';
import type { TermPlan } from '../../types';

// Hoist mocks before importing the context module to ensure session handling
// and service calls are intercepted during module initialization.
const getSessionMock = vi.fn();

vi.mock('../../services/supabaseClient', () => ({
  supabase: {
    auth: {
      // Return the mock's resolved value directly to allow tests to configure
      // either `{ data: { session: ... } }` or the simpler `{ session: ... }`.
      getSession: () => getSessionMock(),
    },
  },
}));

// Mock do service de fetch de planos
const serviceFetchTermPlansMock = vi.fn();

vi.mock('../../features/TermPlanning/TermPlanningService', () => ({
  fetchTermPlans: (...args: any[]) => serviceFetchTermPlansMock(...args),
}));

// Now import the context under test after mocks are in place
import { GlobalPlanningProvider, useGlobalPlanning } from '../GlobalPlanningContext';
import { } from '../../types';

describe('GlobalPlanningContext - refreshTermPlans → termPlans', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('resolve userId via sessão e hidrata termPlans com resultado do service', async () => {
    const userId = 'user-ctx-1';

    // Sessão simulada (formato compatível com Supabase: { data: { session } })
    // Use mockResolvedValue so multiple internal calls to getSession() succeed.
    getSessionMock.mockResolvedValue({
      data: {
        session: {
          user: { id: userId },
        },
      },
    });

    const plansFromService: TermPlan[] = [
      {
        id: 'plan-ctx-1',
        created_at: new Date().toISOString(),
        period: 1,
        regime: 'Trimestre',
        subject: 'Geografia',
        grade: '8º Ano',
        level: 'Ensino Fundamental',
        workloadWeekly: 2,
        reserves: { monthlyExam: true, termExam: true, recovery: false },
        totalClasses: 24,
        gradingGrid: { vistos: 5, trabalhos: 5, monthlyExam: 10, termExam: 10, others: 0 },
        stateBase: 'Minas Gerais',
        educationSphere: 'Estadual',
        generatedText: '# Planejamento Geografia',
        lessons: [],
      },
    ];

    // Provide a persistent mock response so both the initial mount and explicit
    // refresh call receive the same data.
    serviceFetchTermPlansMock.mockResolvedValue(plansFromService);

    const TestConsumer: React.FC = () => {
      const ctx = useGlobalPlanning();
      React.useEffect(() => {
        (globalThis as any).__lastPlanningContext = ctx;
      }, [ctx]);
      return null;
    };

    const { createRoot } = require('react-dom/client');

    act(() => {
      const container = document.createElement('div');
      document.body.appendChild(container);
      createRoot(container).render(
        <GlobalPlanningProvider>
          <TestConsumer />
        </GlobalPlanningProvider>
      );
    });

    const ctx = (globalThis as any).__lastPlanningContext as ReturnType<typeof useGlobalPlanning>;

    expect(ctx.termPlans).toEqual([]);

    await act(async () => {
      await ctx.refreshTermPlans();
    });

    // Read the up-to-date context snapshot that TestConsumer keeps updated.
    const latestCtx = (globalThis as any).__lastPlanningContext as ReturnType<typeof useGlobalPlanning>;

    expect(serviceFetchTermPlansMock).toHaveBeenCalledWith(userId);
    expect(latestCtx.termPlans).toHaveLength(1);
    expect(latestCtx.termPlans[0].subject).toBe('Geografia');
  });
});

