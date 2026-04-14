// Reemplazá esto con los datos de Project Settings > API en tu panel de Supabase
const supabaseUrl = 'https://ahcnucxorrtzxutevncc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoY251Y3hvcnJ0enh1dGV2bmNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4NjIxODIsImV4cCI6MjA4OTQzODE4Mn0.6LQhnLaQnT83Xi_8VWfWM9KyVts3gS_I4mgT5E_UEC0'

const _supabase = supabase.createClient(supabaseUrl, supabaseAnonKey)

// La exportamos para usarla en otros archivos
window.supabaseClient = _supabase;