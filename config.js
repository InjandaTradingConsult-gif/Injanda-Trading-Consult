const SUPABASE_URL = "https://wtcldzvpzvscgiidoscp.supabase.co/rest/v1/";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind0Y2xkenZwenZzY2dpaWRvc2NwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxOTc3MDAsImV4cCI6MjExMTc3MzcwMH0.4EzRgf-tw-OcgVr2MPLIHk9CGbMZ6nVdz0jiE4b553A";

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
