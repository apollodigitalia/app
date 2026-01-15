
import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * CONFIGURAÇÃO DO SUPABASE
 * Credenciais inseridas manualmente para conexão direta.
 */

const supabaseUrl = 'https://slpfwabeamimhohdrzdd.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNscGZ3YWJlYW1pbWhvaGRyemRkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc0MzI3MjIsImV4cCI6MjA4MzAwODcyMn0.BSS1lCrI2V1kWIxCj9RIQJ7_VfUEpboSYEl8vSkcnqg';

// Inicializa o cliente do Supabase
// Fix: Explicitly typing `supabase` as `SupabaseClient` to ensure correct type inference for `auth` methods.
export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

// Indica que as chaves foram configuradas com sucesso
export const isSupabaseConfigured = true;

/**
 * IMPORTANTE: A verificação de token é uma funcionalidade de segurança essencial
 * do Supabase e do padrão JWT. Ela não pode e não deve ser desabilitada,
 * pois isso comprometeria a autenticidade e a integridade das sessões dos usuários,
 * expondo dados e funcionalidades a acessos não autorizados.
 *
 * Para resolver problemas como 'Invalid Refresh Token', a abordagem correta é
 * implementar o tratamento de erros adequado no ciclo de vida da autenticação,
 * como feito em `App.tsx` para o evento `TOKEN_REFRESH_ERROR`, que desloga o usuário
 * para que ele possa iniciar uma nova sessão segura.
 */