import { supabase } from '@/integrations/supabase/client';
import * as XLSX from 'xlsx';

// Auth
export const authAPI = {
  registerUsuario: async (data: { login: string; email: string; senha: string }) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.senha,
      options: {
        data: {
          login: data.login,
          role: 'usuario'
        }
      }
    });
    if (error) throw error;
    return { data: authData };
  },
  
  loginUsuario: async (data: { login: string; senha: string }) => {
    // Buscar email pelo login
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('login', data.login)
      .single();
    
    if (profileError) throw new Error('Login não encontrado');
    
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password: data.senha,
    });
    if (error) throw error;
    return { data: authData };
  },
  
  registerEspecialista: async (data: { login: string; email: string; senha: string }) => {
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.senha,
      options: {
        data: {
          login: data.login,
          role: 'especialista'
        }
      }
    });
    if (error) throw error;
    return { data: authData };
  },
  
  loginEspecialista: async (data: { login: string; senha: string }) => {
    // Buscar email pelo login
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('email')
      .eq('login', data.login)
      .single();
    
    if (profileError) throw new Error('Login não encontrado');
    
    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email: profile.email,
      password: data.senha,
    });
    if (error) throw error;
    return { data: authData };
  },
};

// Testes
export const testesAPI = {
  responderTeste: async (respostas: Record<string, boolean>) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('login, email')
      .eq('user_id', user.id)
      .single();
    
    if (!profile) throw new Error('Perfil não encontrado');
    
    const total_sim = Object.values(respostas).filter(v => v).length;
    const resultado = total_sim >= 5 ? 'recomendado_acompanhamento' : 'sem_recomendacoes';
    
    const { data, error } = await supabase
      .from('testes')
      .insert({
        usuario_login: profile.login,
        usuario_email: profile.email,
        respostas_json: respostas,
        total_sim,
        resultado
      })
      .select()
      .single();
    
    if (error) throw error;
    return { data };
  },
  
  meusResultados: async (page = 1, pageSize = 10) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Usuário não autenticado');
    
    const { data: profile } = await supabase
      .from('profiles')
      .select('email')
      .eq('user_id', user.id)
      .single();
    
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    
    const { data, error, count } = await supabase
      .from('testes')
      .select('*', { count: 'exact' })
      .eq('usuario_email', profile?.email)
      .order('created_at', { ascending: false })
      .range(from, to);
    
    if (error) throw error;
    return { data: { items: data, total: count, page, page_size: pageSize } };
  },
};

// Especialista
export const especialistaAPI = {
  listarTestes: async (params: { page?: number; page_size?: number; email?: string; login?: string }) => {
    const page = params.page || 1;
    const pageSize = params.page_size || 10;
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;
    
    let query = supabase
      .from('testes')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });
    
    if (params.email) {
      query = query.eq('usuario_email', params.email);
    }
    if (params.login) {
      query = query.eq('usuario_login', params.login);
    }
    
    const { data, error, count } = await query.range(from, to);
    
    if (error) throw error;
    return { data: { items: data, total: count, page, page_size: pageSize } };
  },
};

// Dados
export const dadosAPI = {
  uploadPlanilha: async (file: File) => {
    const reader = new FileReader();
    
    return new Promise((resolve, reject) => {
      reader.onload = async (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          
          const { data: { user } } = await supabase.auth.getUser();
          if (!user) throw new Error('Usuário não autenticado');
          
          const { data: profile } = await supabase
            .from('profiles')
            .select('login, role')
            .eq('user_id', user.id)
            .single();
          
          if (!profile) throw new Error('Perfil não encontrado');
          
          const { data: upload, error } = await supabase
            .from('uploads')
            .insert({
              filename: file.name,
              uploader_login: profile.login,
              uploader_role: profile.role,
              rows_count: jsonData.length
            })
            .select()
            .single();
          
          if (error) throw error;
          
          // Armazenar dados no localStorage temporariamente para dashboards
          localStorage.setItem('ibge_data', JSON.stringify(jsonData));
          
          resolve({ 
            data: { 
              preview: jsonData.slice(0, 50),
              rows_count: jsonData.length,
              upload_id: upload.id
            } 
          });
        } catch (error) {
          reject(error);
        }
      };
      
      reader.onerror = reject;
      reader.readAsBinaryString(file);
    });
  },
  
  obterResumo: async () => {
    const storedData = localStorage.getItem('ibge_data');
    if (!storedData) {
      return { data: { series: [], totals: [] } };
    }
    
    const data = JSON.parse(storedData);
    
    // Agregar dados por indicador e ano
    const aggregated = data.reduce((acc: any, row: any) => {
      const indicador = row.indicador || row.Indicador || 'Sem indicador';
      const ano = row.ano || row.Ano || 'Sem ano';
      const valor = parseFloat(row.valor || row.Valor || 0);
      
      if (!acc[indicador]) {
        acc[indicador] = {};
      }
      if (!acc[indicador][ano]) {
        acc[indicador][ano] = 0;
      }
      acc[indicador][ano] += valor;
      
      return acc;
    }, {});
    
    // Converter para formato de séries
    const series = Object.entries(aggregated).map(([indicador, anos]: [string, any]) => ({
      indicador,
      data: Object.entries(anos).map(([ano, valor]) => ({ ano, valor }))
    }));
    
    return { data: { series, raw: data } };
  },
};
