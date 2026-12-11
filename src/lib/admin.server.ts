import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';

export async function assertAdmin(supabase:SupabaseClient<Database>,userId:string){
 const {data,isAdminError}=await supabase.rpc('has_role',{_user_id:userId,_role:'admin'}).then(result=>({data:result.data,isAdminError:result.error}));
 if(isAdminError||!data)throw new Error('Administrator access required');
}

export async function recordActivity(supabase:SupabaseClient<Database>,actorId:string,action:string,entityType:string,entityId:string,summary:Record<string,Json>={}){
 const {error}=await supabase.from('admin_activity').insert({actor_id:actorId,action,entity_type:entityType,entity_id:entityId,summary});
 if(error)throw error;
}
