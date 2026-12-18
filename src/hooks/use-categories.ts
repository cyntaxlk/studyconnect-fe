"use client"

import { useQuery } from "@tanstack/react-query"

import { queryKeys } from "@/lib/api/query-keys"
import { categoriesApi } from "@/lib/api/users"

/** The fixed category list the API seeds; it changes only with a migration, so it is fetched once per visit. */
export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list, staleTime: Infinity })
}
