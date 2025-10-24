import { createSupabaseServerClient } from '@/libs/supabase/supabase-server-client';

export async function setTrialStatus({
  userId,
  status = false,
}: {
  userId: string;
  status?: boolean;
}) {
  const supabase = await createSupabaseServerClient();

  const { data: currentData, error: selectError } = await supabase
    .from('customers')
    .select('trial')
    .eq('id', userId)
    .single();

  if (selectError) {
    throw new Error(`Failed to get current trial status: ${selectError.message}`);
  }

  if (!currentData) {
    throw new Error('Customer not found');
  }

  if (currentData.trial === status) {
    // No update needed
    return currentData;
  }

  const { data, error } = await supabase
  .from('customers')
  .update({ trial: status })
  .eq('id', userId)
  .select()
  .single();

  if (error) {
    throw new Error(`Failed to update trial status: ${error.message}`);
  }
  return data;
}
