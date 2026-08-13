import { useQuery } from '@tanstack/react-query'
import { fetchClubSummary } from '../api/club.ts'


// Custom hook to fetch data from the API
export function useHookApi(queryKey: string[]) {
  return useQuery({
    queryKey: queryKey,
    queryFn: ({ signal }) => fetchClubSummary(signal),
    retry: 1,
    retryDelay: 400,
  })
}
