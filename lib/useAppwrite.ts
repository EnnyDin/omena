import { useEffect, useState, useCallback } from "react";
import { Alert } from "react-native";

interface UseAppwriteOptions<T> {
  fn: () => Promise<T>;
  params?: object;
  skip?: boolean;
}

interface UseAppwriteResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: (newParams?: any) => Promise<void>;
}

export const useAppwrite = <T>({ 
  fn, 
  params = {}, 
  skip = false 
}: UseAppwriteOptions<T>): UseAppwriteResult<T> => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(!skip);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async (fetchParams?: any) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await fn();
      setData(result);
    } catch (err: any) {
      // We only capture the error message to keep the state clean
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(errorMessage);
      
      // We don't alert here because some errors (like 401) are expected behavior
      console.log("useAppwrite execution handled error"); 
    } finally {
      setLoading(false);
    }
  }, [fn]);

  useEffect(() => {
    if (!skip) {
      fetchData();
    }
  }, [fetchData, skip]);

  const refetch = async (newParams?: any) => await fetchData(newParams);

  return { data, loading, error, refetch };
};