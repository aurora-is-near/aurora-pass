import { useQuery } from 'react-query';
import { supabase } from '../supabase';
import { FeaturedApp } from '../types/custom';

const getFeaturedApps = async (): Promise<FeaturedApp[]> => {
  const { data, error } = await supabase
    .from('featured_apps')
    .select('*')

    console.log('fetched', error, data)

  if (error) {
    throw new Error(error.message)
  }

  if (!data) {
    throw new Error('No featured apps found')
  }

  return data as FeaturedApp[]
}

export const useFeaturedApps = () => {
  const query = useQuery(['featured-apps2'], getFeaturedApps)

  return {
    featuredApps: query.data ?? [],
    isLoadingFeaturedApps: query.isLoading,
  };
};
