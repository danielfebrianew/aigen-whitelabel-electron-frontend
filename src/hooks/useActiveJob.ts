'use client';

import { useState, useEffect, useCallback } from 'react';
import apiService from '@/lib/fetch';

interface ActiveJob {
  jobId: string;
  taskId: string;
  productName: string;
  thumbnailUrl: string | null;
  status: string;
  createdAt: string;
}

interface ActiveJobResponse {
  statusCode: number;
  message: string;
  data: ActiveJob | null;
}

export function useActiveJob() {
  const [activeJob, setActiveJob] = useState<ActiveJob | null>(null);
  const [isCheckingActiveJob, setIsCheckingActiveJob] = useState(true);

  useEffect(() => {
    let cancelled = false;

    apiService
      .get<ActiveJobResponse>('/api/v1/generate-pro/active-job')
      .then((res) => {
        if (!cancelled) setActiveJob(res.data ?? null);
      })
      .catch(() => {
        // If check fails (backend down, network error), just proceed without reconnection
      })
      .finally(() => {
        if (!cancelled) setIsCheckingActiveJob(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const clearActiveJob = useCallback(() => {
    setActiveJob(null);
  }, []);

  return { activeJob, isCheckingActiveJob, clearActiveJob };
}
