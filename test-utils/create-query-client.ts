import * as reactQuery from "react-query"

type QueryClientMethodName = keyof reactQuery.QueryClient
type QueryClientMethods = { [key in QueryClientMethodName]: boolean }

const mockedQueryClientMethods: QueryClientMethods = {
  mount: true,
  unmount: true,
  isFetching: true,
  isMutating: true,
  cancelMutations: true,
  executeMutation: true,
  defaultQueryObserverOptions: true,
  getQueryData: true,
  getQueriesData: true,
  setQueryData: true,
  setQueriesData: true,
  getQueryState: true,
  removeQueries: true,
  resetQueries: true,
  cancelQueries: true,
  invalidateQueries: true,
  refetchQueries: true,
  fetchQuery: true,
  prefetchQuery: true,
  fetchInfiniteQuery: true,
  prefetchInfiniteQuery: true,
  resumePausedMutations: true,
  getQueryCache: true,
  getMutationCache: true,
  getDefaultOptions: true,
  setDefaultOptions: true,
  setQueryDefaults: true,
  getQueryDefaults: true,
  setMutationDefaults: true,
  getMutationDefaults: true,
  defaultQueryOptions: true,
  defaultMutationOptions: true,
  clear: true,
}

const createQueryClientMethodSpy = (
  queryClient: reactQuery.QueryClient,
  key: keyof reactQuery.QueryClient
) => {
  queryClient[key] = jest.spyOn(queryClient, key) as jest.Mock
}

/**
 * Create a query client that also lets us spy on its functions.
 */
export const createQueryClient = (config?: reactQuery.QueryClientConfig) => {
  const queryClient = new reactQuery.QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: Infinity,
      },
      mutations: {
        retry: false,
      },
    },
    ...config,
  })

  Object.entries(mockedQueryClientMethods)
    .filter(([, value]) => !!value)
    .forEach(([key]) => {
      createQueryClientMethodSpy(queryClient, key as QueryClientMethodName)
    })

  return queryClient
}
