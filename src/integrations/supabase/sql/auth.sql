
-- This function will be used to safely fetch user profile data without triggering RLS recursion
CREATE OR REPLACE FUNCTION "ShiftSage".get_profile_by_id(user_id uuid)
 RETURNS TABLE(id uuid, email text, role text)
 LANGUAGE sql
 SECURITY DEFINER
AS $function$
  SELECT id, email, role FROM "ShiftSage".profiles WHERE id = user_id;
$function$;
